import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Comment } from '@/lib/apiTypes';
import { mixpanel } from '@/lib/mixpanel';
import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface CommentsSheetProps {
    pollId: string;
    visible: boolean;
    onClose: () => void;
    commentsCount: number;
}

function formatTimeAgo(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);

    if (diffMin < 1) return 'только что';
    if (diffMin < 60) return `${diffMin} мин`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} ч`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} д`;
    const diffWeeks = Math.floor(diffDays / 7);
    return `${diffWeeks} нед`;
}

export default function CommentsSheet({ pollId, visible, onClose, commentsCount }: CommentsSheetProps) {
    const [text, setText] = useState('');
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const insets = useSafeAreaInsets();

    const { data, isLoading } = useQuery({
        queryKey: ['comments', pollId],
        queryFn: () => api.getComments(pollId),
        enabled: visible,
    });

    const createMutation = useMutation({
        mutationFn: (commentText: string) => api.createComment(pollId, commentText),
        onSuccess: () => {
            setText('');
            // Track analytics
            mixpanel.track('Comment Added', { pollId });

            queryClient.invalidateQueries({ queryKey: ['comments', pollId] });
            queryClient.invalidateQueries({ queryKey: ['polls'] });
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (commentId: string) => api.deleteComment(commentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['comments', pollId] });
            queryClient.invalidateQueries({ queryKey: ['polls'] });
        },
    });

    const handleSend = () => {
        const trimmed = text.trim();
        if (trimmed.length === 0 || createMutation.isPending) return;
        createMutation.mutate(trimmed);
    };

    const renderComment = ({ item }: { item: Comment }) => {
        const isOwn = user?.id === item.user.id;

        return (
            <View style={styles.commentItem}>
                <Image
                    source={{ uri: item.user.avatar || 'https://via.placeholder.com/36' }}
                    style={styles.avatar}
                />
                <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                        <Text style={styles.username}>{item.user.username || 'Аноним'}</Text>
                        <Text style={styles.time}>{formatTimeAgo(item.createdAt)}</Text>
                    </View>
                    <Text style={styles.commentText}>{item.text}</Text>
                </View>
                {isOwn && (
                    <TouchableOpacity
                        style={styles.deleteBtn}
                        onPress={() => deleteMutation.mutate(item.id)}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="trash-outline" size={16} color="#FF3B30" />
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.overlay}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.sheetContainer}
                >
                    <View style={[styles.sheet, { paddingBottom: insets.bottom || 16 }]}>
                        {/* Шапка */}
                        <View style={styles.header}>
                            <View style={styles.handle} />
                            <Text style={styles.title}>Комментарии ({data?.total ?? commentsCount})</Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                                <Ionicons name="close" size={24} color={BrandColors.white} />
                            </TouchableOpacity>
                        </View>

                        {/* Список */}
                        {isLoading ? (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator color={BrandColors.primary} />
                            </View>
                        ) : (
                            <FlatList
                                data={data?.comments || []}
                                renderItem={renderComment}
                                keyExtractor={(item) => item.id}
                                style={styles.list}
                                contentContainerStyle={styles.listContent}
                                ListEmptyComponent={
                                    <View style={styles.emptyContainer}>
                                        <Ionicons name="chatbubble-outline" size={48} color="rgba(255,255,255,0.2)" />
                                        <Text style={styles.emptyText}>Пока нет комментариев</Text>
                                        <Text style={styles.emptySubtext}>Будьте первым!</Text>
                                    </View>
                                }
                            />
                        )}

                        {/* Поле ввода */}
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Написать комментарий..."
                                placeholderTextColor="rgba(255,255,255,0.4)"
                                value={text}
                                onChangeText={setText}
                                multiline
                                maxLength={500}
                            />
                            <TouchableOpacity
                                style={[styles.sendBtn, text.trim().length === 0 && styles.sendBtnDisabled]}
                                onPress={handleSend}
                                disabled={text.trim().length === 0 || createMutation.isPending}
                                activeOpacity={0.7}
                            >
                                {createMutation.isPending ? (
                                    <ActivityIndicator size="small" color={BrandColors.white} />
                                ) : (
                                    <Ionicons name="send" size={20} color={BrandColors.white} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    sheetContainer: {
        maxHeight: '80%',
    },
    sheet: {
        backgroundColor: '#1A1A2E',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        minHeight: 400,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    handle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
    },
    closeBtn: {
        position: 'absolute',
        right: 16,
        top: 28,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    list: {
        flex: 1,
    },
    listContent: {
        padding: 16,
        gap: 16,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        gap: 8,
    },
    emptyText: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.5)',
        fontWeight: '500',
    },
    emptySubtext: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.3)',
    },
    commentItem: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    commentContent: {
        flex: 1,
    },
    commentHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 2,
    },
    username: {
        fontSize: 13,
        fontWeight: '600',
        color: BrandColors.white,
    },
    time: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.4)',
    },
    commentText: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.85)',
        lineHeight: 20,
    },
    deleteBtn: {
        padding: 4,
        marginTop: 2,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    input: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 16,
        color: BrandColors.white,
        maxHeight: 100,
    },
    sendBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: BrandColors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendBtnDisabled: {
        backgroundColor: 'rgba(139, 92, 246, 0.3)',
    },
});
