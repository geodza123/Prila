import AsyncStorage from '@react-native-async-storage/async-storage'
import { io, Socket } from 'socket.io-client'
import { ConversationMessage } from './apiTypes'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api'
const SOCKET_URL = API_URL.replace('/api', '')

type MessageHandler = (message: ConversationMessage) => void
type TypingHandler = (data: { userId: string; conversationId: string; isTyping: boolean }) => void
type ReadHandler = (data: { conversationId: string; userId: string; readAt: string }) => void
type ConversationUpdatedHandler = (data: { conversationId: string; lastMessage: ConversationMessage }) => void

class SocketClient {
    private socket: Socket | null = null
    private messageHandlers: MessageHandler[] = []
    private typingHandlers: TypingHandler[] = []
    private readHandlers: ReadHandler[] = []
    private conversationUpdatedHandlers: ConversationUpdatedHandler[] = []
    private connectPromise: Promise<void> | null = null

    async connect(): Promise<void> {
        if (this.socket?.connected) return

        // Если уже в процессе подключения — ждём
        if (this.connectPromise) return this.connectPromise

        this.connectPromise = new Promise(async (resolve) => {
            const token = await AsyncStorage.getItem('@photowite_token')
            if (!token) {
                this.connectPromise = null
                return resolve()
            }

            // Если socket существует но отключён — удаляем
            if (this.socket) {
                this.socket.removeAllListeners()
                this.socket.disconnect()
            }

            this.socket = io(SOCKET_URL, {
                auth: { token },
                transports: ['websocket'],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionAttempts: 10,
            })

            this.socket.on('connect', () => {
                this.connectPromise = null
                resolve()
            })

            this.socket.on('connect_error', () => {
                this.connectPromise = null
                resolve()
            })

            // Таймаут подключения 5 сек
            setTimeout(() => {
                this.connectPromise = null
                resolve()
            }, 5000)

            this.socket.on('disconnect', (reason) => {
                console.log('[Socket] Disconnected:', reason)
            })

            this.socket.on('new_message', (message: ConversationMessage) => {
                this.messageHandlers.forEach(h => h(message))
            })

            this.socket.on('user_typing', (data) => {
                this.typingHandlers.forEach(h => h(data))
            })

            this.socket.on('messages_read_ack', (data) => {
                this.readHandlers.forEach(h => h(data))
            })

            this.socket.on('conversation_updated', (data) => {
                this.conversationUpdatedHandlers.forEach(h => h(data))
            })
        })

        return this.connectPromise
    }

    disconnect() {
        this.socket?.removeAllListeners()
        this.socket?.disconnect()
        this.socket = null
        this.connectPromise = null
        this.messageHandlers = []
        this.typingHandlers = []
        this.readHandlers = []
        this.conversationUpdatedHandlers = []
    }

    joinConversation(conversationId: string) {
        if (this.socket?.connected) {
            this.socket.emit('join_conversation', conversationId)
        }
    }

    leaveConversation(conversationId: string) {
        if (this.socket?.connected) {
            this.socket.emit('leave_conversation', conversationId)
        }
    }

    /**
     * Отправка с таймаутом 5 сек — если socket не ответил, reject
     */
    sendMessage(conversationId: string, content: string): Promise<ConversationMessage> {
        return new Promise((resolve, reject) => {
            if (!this.socket?.connected) {
                return reject(new Error('Socket not connected'))
            }

            const timeout = setTimeout(() => {
                reject(new Error('Send message timeout'))
            }, 5000)

            this.socket.emit(
                'send_message',
                { conversationId, content },
                (response: { success: boolean; message?: ConversationMessage; error?: string }) => {
                    clearTimeout(timeout)
                    if (response.success && response.message) {
                        resolve(response.message)
                    } else {
                        reject(new Error(response.error || 'Failed to send message'))
                    }
                }
            )
        })
    }

    startTyping(conversationId: string) {
        if (this.socket?.connected) {
            this.socket.emit('typing_start', conversationId)
        }
    }

    stopTyping(conversationId: string) {
        if (this.socket?.connected) {
            this.socket.emit('typing_stop', conversationId)
        }
    }

    markAsRead(conversationId: string) {
        if (this.socket?.connected) {
            this.socket.emit('messages_read', conversationId)
        }
    }

    onNewMessage(handler: MessageHandler) {
        this.messageHandlers.push(handler)
        return () => {
            this.messageHandlers = this.messageHandlers.filter(h => h !== handler)
        }
    }

    onTyping(handler: TypingHandler) {
        this.typingHandlers.push(handler)
        return () => {
            this.typingHandlers = this.typingHandlers.filter(h => h !== handler)
        }
    }

    onMessagesRead(handler: ReadHandler) {
        this.readHandlers.push(handler)
        return () => {
            this.readHandlers = this.readHandlers.filter(h => h !== handler)
        }
    }

    onConversationUpdated(handler: ConversationUpdatedHandler) {
        this.conversationUpdatedHandlers.push(handler)
        return () => {
            this.conversationUpdatedHandlers = this.conversationUpdatedHandlers.filter(h => h !== handler)
        }
    }

    get isConnected() {
        return this.socket?.connected ?? false
    }
}

export const socketClient = new SocketClient()
