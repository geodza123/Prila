import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { ConversationMessage } from '@/lib/apiTypes';
import { socketClient } from '@/lib/socket';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ChatScreen() {
    const { id: conversationId } = useLocalSearchParams<{ id: string }>();
    const { user } = useAuth();
    const router = useRouter();
    const flatListRef = useRef<FlatList>(null);

    const [messages, setMessages] = useState<ConversationMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const [nextCursor, setNextCursor] = useState<string | null>(null);
    const [otherUser, setOtherUser] = useState<{ username: string | null; avatar: string | null } | null>(null);
    const [readAt, setReadAt] = useState<string | null>(null);
    const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Загрузка начальных сообщений и инфо о собеседнике
    useEffect(() => {
        if (!conversationId) return;

        const loadInitial = async () => {
            try {
                const [messagesData, conversationsData] = await Promise.all([
                    api.getMessages(conversationId),
                    api.getConversations(),
                ]);

                setMessages(messagesData.messages.reverse());
                setNextCursor(messagesData.nextCursor);

                const conv = conversationsData.find(c => c.id === conversationId);
                if (conv?.otherUser) {
                    setOtherUser(conv.otherUser);
                }

                // Пометить прочитанным
                socketClient.markAsRead(conversationId);
            } catch (error) {
                console.error('Failed to load messages:', error);
            } finally {
                setLoading(false);
            }
        };

        loadInitial();
        socketClient.connect().then(() => {
            socketClient.joinConversation(conversationId);
        });

        return () => {
            socketClient.leaveConversation(conversationId);
        };
    }, [conversationId]);

    // Подписка на real-time события
    useEffect(() => {
        if (!conversationId) return;

        const unsubMsg = socketClient.onNewMessage((msg) => {
            if (msg.conversationId === conversationId) {
                setMessages(prev => {
                    if (prev.some(m => m.id === msg.id)) return prev;
                    return [...prev, msg];
                });
                // Авто-прочтение если чужое сообщение
                if (msg.senderId !== user?.id) {
                    socketClient.markAsRead(conversationId);
                }
            }
        });

        const unsubTyping = socketClient.onTyping((data) => {
            if (data.conversationId === conversationId && data.userId !== user?.id) {
                setOtherUserTyping(data.isTyping);
            }
        });

        const unsubRead = socketClient.onMessagesRead((data) => {
            if (data.conversationId === conversationId && data.userId !== user?.id) {
                setReadAt(data.readAt);
            }
        });

        return () => {
            unsubMsg();
            unsubTyping();
            unsubRead();
        };
    }, [conversationId, user?.id]);

    // Typing indicator логика
    const handleTextChange = (text: string) => {
        setInputText(text);

        if (!isTyping && text.length > 0) {
            setIsTyping(true);
            socketClient.startTyping(conversationId!);
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socketClient.stopTyping(conversationId!);
        }, 2000);
    };

    const handleSend = async () => {
        const text = inputText.trim();
        if (!text || sending || !conversationId) return;

        setInputText('');
        setSending(true);

        if (isTyping) {
            setIsTyping(false);
            socketClient.stopTyping(conversationId);
        }

        try {
            await socketClient.sendMessage(conversationId, text);
        } catch {
            // Fallback на REST если socket не работает
            try {
                const msg = await api.sendMessageRest(conversationId, text);
                setMessages(prev => [...prev, msg]);
            } catch (error) {
                console.error('Failed to send message:', error);
                setInputText(text);
            }
        } finally {
            setSending(false);
        }
    };

    const loadMore = async () => {
        if (!nextCursor || !conversationId) return;
        try {
            const data = await api.getMessages(conversationId, nextCursor);
            setMessages(prev => [...data.messages.reverse(), ...prev]);
            setNextCursor(data.nextCursor);
        } catch (error) {
            console.error('Failed to load more:', error);
        }
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    };

    const isLastOwnMessage = useCallback((msg: ConversationMessage, index: number) => {
        if (msg.senderId !== user?.id) return false;
        // Последнее сообщение от текущего юзера
        for (let i = index + 1; i < messages.length; i++) {
            if (messages[i].senderId === user?.id) return false;
        }
        return true;
    }, [messages, user?.id]);

    const renderMessage = ({ item, index }: { item: ConversationMessage; index: number }) => {
        const isOwn = item.senderId === user?.id;
        const showReadReceipt = isOwn && isLastOwnMessage(item, index);

        return (
            <View style={[styles.messageRow, isOwn && styles.messageRowOwn]}>
                <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
                    <Text style={[styles.messageText, isOwn && styles.messageTextOwn]}>{item.content}</Text>
                    <View style={styles.messageFooter}>
                        <Text style={[styles.messageTime, isOwn && styles.messageTimeOwn]}>
                            {formatTime(item.createdAt)}
                        </Text>
                        {showReadReceipt && (
                            <Ionicons
                                name={readAt ? 'checkmark-done' : 'checkmark'}
                                size={14}
                                color={readAt ? '#4FC3F7' : 'rgba(255,255,255,0.5)'}
                                style={{ marginLeft: 4 }}
                            />
                        )}
                    </View>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={BrandColors.primary} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color={BrandColors.white} />
                </TouchableOpacity>
                {otherUser?.avatar ? (
                    <Image source={{ uri: otherUser.avatar }} style={styles.headerAvatar} />
                ) : (
                    <View style={styles.headerAvatarPlaceholder}>
                        <Ionicons name="person" size={16} color={BrandColors.gray} />
                    </View>
                )}
                <View style={styles.headerInfo}>
                    <Text style={styles.headerName} numberOfLines={1}>
                        {otherUser?.username || 'Пользователь'}
                    </Text>
                    {otherUserTyping && (
                        <Text style={styles.typingText}>печатает...</Text>
                    )}
                </View>
            </View>

            <KeyboardAvoidingView
                style={styles.chatContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.messagesList}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                    onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
                    onStartReached={loadMore}
                    onStartReachedThreshold={0.5}
                    ListEmptyComponent={
                        <View style={styles.emptyChat}>
                            <Ionicons name="chatbubble-outline" size={48} color={BrandColors.gray} />
                            <Text style={styles.emptyChatText}>Начните разговор!</Text>
                        </View>
                    }
                />

                {/* Input */}
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Сообщение..."
                        placeholderTextColor={BrandColors.gray}
                        value={inputText}
                        onChangeText={handleTextChange}
                        multiline
                        maxLength={2000}
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, (!inputText.trim() || sending) && styles.sendButtonDisabled]}
                        onPress={handleSend}
                        disabled={!inputText.trim() || sending}
                    >
                        {sending ? (
                            <ActivityIndicator size="small" color={BrandColors.white} />
                        ) : (
                            <Ionicons name="send" size={20} color={BrandColors.white} />
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BrandColors.dark,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        marginRight: 8,
    },
    headerAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    headerAvatarPlaceholder: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerInfo: {
        marginLeft: 10,
        flex: 1,
    },
    headerName: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
    },
    typingText: {
        fontSize: 13,
        color: BrandColors.primary,
        marginTop: 1,
    },
    chatContainer: {
        flex: 1,
    },
    messagesList: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        flexGrow: 1,
        justifyContent: 'flex-end',
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 6,
        justifyContent: 'flex-start',
    },
    messageRowOwn: {
        justifyContent: 'flex-end',
    },
    bubble: {
        maxWidth: '78%',
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 18,
    },
    bubbleOwn: {
        backgroundColor: BrandColors.primary,
        borderBottomRightRadius: 4,
    },
    bubbleOther: {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
        color: BrandColors.white,
        lineHeight: 20,
    },
    messageTextOwn: {
        color: BrandColors.white,
    },
    messageFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 2,
    },
    messageTime: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
    },
    messageTimeOwn: {
        color: 'rgba(255, 255, 255, 0.7)',
    },
    emptyChat: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyChatText: {
        fontSize: 16,
        color: BrandColors.gray,
        marginTop: 12,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
        backgroundColor: BrandColors.dark,
    },
    textInput: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 10,
        fontSize: 16,
        color: BrandColors.white,
        maxHeight: 100,
        marginRight: 8,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: BrandColors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        opacity: 0.5,
    },
});
