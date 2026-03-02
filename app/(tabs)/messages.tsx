import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { ConversationListItem, ConversationMessage } from '@/lib/apiTypes';
import { socketClient } from '@/lib/socket';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function MessagesScreen() {
    const { user } = useAuth();
    const router = useRouter();
    const [conversations, setConversations] = useState<ConversationListItem[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadConversations = useCallback(async () => {
        try {
            const data = await api.getConversations();
            setConversations(data);
        } catch (error) {
            console.error('Failed to load conversations:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // При фокусе на экран — перезагружаем список (сбрасывает бейджи непрочитанных)
    useFocusEffect(
        useCallback(() => {
            loadConversations();
        }, [loadConversations])
    );

    useEffect(() => {
        loadConversations();
        socketClient.connect();

        const unsubConvUpdate = socketClient.onConversationUpdated((data) => {
            setConversations(prev => {
                const updated = prev.map(c =>
                    c.id === data.conversationId
                        ? { ...c, lastMessage: data.lastMessage, unreadCount: c.unreadCount + 1, updatedAt: new Date().toISOString() }
                        : c
                );
                return updated.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
            });
        });

        const unsubNewMsg = socketClient.onNewMessage((message: ConversationMessage) => {
            if (message.senderId !== user?.id) {
                setConversations(prev => {
                    const exists = prev.find(c => c.id === message.conversationId);
                    if (exists) {
                        return prev.map(c =>
                            c.id === message.conversationId
                                ? { ...c, lastMessage: message, unreadCount: c.unreadCount + 1, updatedAt: new Date().toISOString() }
                                : c
                        ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                    }
                    return prev;
                });
            }
        });

        return () => {
            unsubConvUpdate();
            unsubNewMsg();
        };
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadConversations();
        setRefreshing(false);
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        } else if (days === 1) {
            return 'Вчера';
        } else if (days < 7) {
            return date.toLocaleDateString('ru-RU', { weekday: 'short' });
        }
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    };

    const renderItem = ({ item }: { item: ConversationListItem }) => (
        <TouchableOpacity
            style={styles.conversationItem}
            onPress={() => router.push(`/chat/${item.id}`)}
            activeOpacity={0.7}
        >
            {item.otherUser?.avatar ? (
                <Image source={{ uri: item.otherUser.avatar }} style={styles.avatar} />
            ) : (
                <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={24} color={BrandColors.gray} />
                </View>
            )}

            <View style={styles.conversationContent}>
                <View style={styles.conversationHeader}>
                    <Text style={styles.username} numberOfLines={1}>
                        {item.otherUser?.username || 'Пользователь'}
                    </Text>
                    {item.lastMessage && (
                        <Text style={styles.time}>{formatTime(item.lastMessage.createdAt)}</Text>
                    )}
                </View>

                <View style={styles.conversationFooter}>
                    <Text style={[styles.lastMessage, item.unreadCount > 0 && styles.unreadMessage]} numberOfLines={1}>
                        {item.lastMessage
                            ? (item.lastMessage.senderId === user?.id ? 'Вы: ' : '') + item.lastMessage.content
                            : 'Нет сообщений'
                        }
                    </Text>
                    {item.unreadCount > 0 && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{item.unreadCount > 99 ? '99+' : item.unreadCount}</Text>
                        </View>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );

    const EmptyState = () => (
        <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={64} color={BrandColors.gray} />
            <Text style={styles.emptyTitle}>Нет сообщений</Text>
            <Text style={styles.emptySubtitle}>
                Подпишитесь на автора и напишите ему первым через его профиль
            </Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Сообщения</Text>
            </View>

            <FlatList
                data={conversations}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={conversations.length === 0 ? styles.emptyContainer : styles.listContent}
                ListFooterComponent={conversations.length > 0 ? <View style={{ height: 120 }} /> : null}
                ListEmptyComponent={!loading ? EmptyState : null}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={BrandColors.primary}
                    />
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BrandColors.dark,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: BrandColors.white,
        textAlign: 'center',
    },
    conversationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    avatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    conversationContent: {
        flex: 1,
        marginLeft: 12,
    },
    conversationHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
        flex: 1,
        marginRight: 8,
    },
    time: {
        fontSize: 13,
        color: BrandColors.gray,
    },
    conversationFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    lastMessage: {
        fontSize: 13,
        color: BrandColors.gray,
        flex: 1,
        marginRight: 8,
    },
    unreadMessage: {
        color: BrandColors.white,
        fontWeight: '500',
    },
    badge: {
        backgroundColor: BrandColors.primary,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    badgeText: {
        fontSize: 13,
        fontWeight: '700',
        color: BrandColors.white,
    },
    emptyContainer: {
        flex: 1,
    },
    listContent: {
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 13,
        color: BrandColors.gray,
        textAlign: 'center',
        marginTop: 8,
        lineHeight: 20,
    },
});
