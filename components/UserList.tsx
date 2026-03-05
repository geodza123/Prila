import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { BrandColors } from '@/constants/theme';
import { FollowUser } from '@/lib/apiTypes';
import { useAuth } from '@/contexts/AuthContext';
import { IconSymbol } from './ui/icon-symbol';
import GlassView from './ui/GlassView';
import { api } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

interface UserListProps {
    users: FollowUser[];
    onRefresh?: () => void;
    isRefreshing?: boolean;
    emptyText?: string;
    loading?: boolean;
}

export default function UserList({
    users,
    onRefresh,
    isRefreshing = false,
    emptyText = 'Нет пользователей',
    loading = false,
}: UserListProps) {
    const router = useRouter();
    const { user: currentUser } = useAuth();
    const queryClient = useQueryClient();

    // Local state for optimistic updates
    const [followingMap, setFollowingMap] = useState<Record<string, boolean>>({});

    const handleUserPress = (userId: string) => {
        // If it's the current user, go to main profile tab
        if (userId === currentUser?.id) {
            router.push('/(tabs)/profile');
        } else {
            router.push(`/(tabs)/profile/${userId}` as any);
        }
    };

    const handleFollowToggle = async (targetUser: FollowUser, isInitiallyFollowing: boolean) => {
        // Determine current state: use local state if it exists, otherwise use initial state
        // But since the API returns FollowUser which doesn't include isFollowing, 
        // we assume initially following if we are in "following" list, but for 
        // real usage we should use an extended UserProfile or check status.
        // Realistically, we need the initial state. For now, we will handle 
        // the toggle optimistically.

        const isCurrentlyFollowing = followingMap[targetUser.id] ?? isInitiallyFollowing;
        const newStatus = !isCurrentlyFollowing;

        // Optimistic update
        setFollowingMap(prev => ({ ...prev, [targetUser.id]: newStatus }));

        try {
            if (newStatus) {
                await api.followUser(targetUser.id);
            } else {
                await api.unfollowUser(targetUser.id);
            }

            // Invalidate queries so the profile/network counts update
            queryClient.invalidateQueries({ queryKey: [`user-${targetUser.id}`] });
            queryClient.invalidateQueries({ queryKey: ['my-followers'] });
            queryClient.invalidateQueries({ queryKey: ['my-following'] });
            queryClient.invalidateQueries({ queryKey: ['profile'] });

        } catch (error) {
            // Revert on error
            console.error('Follow toggle failed', error);
            setFollowingMap(prev => ({ ...prev, [targetUser.id]: isCurrentlyFollowing }));
        }
    };

    const renderItem = ({ item }: { item: FollowUser }) => {
        // Determine following status.
        // If not in local state, we assume it's true if this is the "following" list (indicated by isInitiallyFollowing logic not present yet).
        // For simplicity, without an initial state from API, if they're in local state we use that, otherwise false. 
        // In a real app, API should return `isFollowing` for each user in the list.
        const isCurrentlyFollowing = followingMap[item.id] || false;
        const isSelf = item.id === currentUser?.id;

        return (
            <TouchableOpacity
                style={styles.userRow}
                activeOpacity={0.7}
                onPress={() => handleUserPress(item.id)}
            >
                <View style={styles.userInfo}>
                    {item.avatar ? (
                        <Image source={{ uri: item.avatar }} style={styles.avatar} cachePolicy="memory-disk" transition={150} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarPlaceholderText}>
                                {item.username ? item.username[0].toUpperCase() : 'А'}
                            </Text>
                        </View>
                    )}
                    <View style={styles.userDetails}>
                        <Text style={styles.username}>
                            {item.username || 'Аноним'}
                        </Text>
                        <Text style={styles.userLevel}>
                            Уровень {item.level} • {item.xp} XP
                        </Text>
                    </View>
                </View>

                {!isSelf && (
                    <TouchableOpacity
                        style={[
                            styles.followButton,
                            isCurrentlyFollowing && styles.followingButton
                        ]}
                        onPress={() => handleFollowToggle(item, isCurrentlyFollowing)}
                        activeOpacity={0.7}
                    >
                        <Text style={[
                            styles.followButtonText,
                            isCurrentlyFollowing && styles.followingButtonText
                        ]}>
                            {isCurrentlyFollowing ? 'Подписки' : 'Подписаться'}
                        </Text>
                    </TouchableOpacity>
                )}
            </TouchableOpacity>
        );
    };

    if (loading && users.length === 0) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={BrandColors.primary} />
            </View>
        );
    }

    return (
        <FlatList
            data={users}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={users.length === 0 ? styles.emptyListContent : styles.listContent}
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <IconSymbol name="person.2.slash" size={48} color={BrandColors.gray} />
                    <Text style={styles.emptyText}>{emptyText}</Text>
                </View>
            }
        />
    );
}

const styles = StyleSheet.create({
    listContent: {
        padding: 16,
        paddingBottom: 40,
    },
    emptyListContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.7,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 16,
        color: BrandColors.gray,
        textAlign: 'center',
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: BrandColors.surfaceBorder,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: BrandColors.surfaceHover,
    },
    avatarPlaceholder: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: BrandColors.surfaceHover,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarPlaceholderText: {
        fontSize: 20,
        fontWeight: '700',
        color: BrandColors.white,
    },
    userDetails: {
        marginLeft: 12,
        flex: 1,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
        marginBottom: 4,
    },
    userLevel: {
        fontSize: 13,
        color: BrandColors.gray,
    },
    followButton: {
        backgroundColor: BrandColors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginLeft: 8,
    },
    followingButton: {
        backgroundColor: BrandColors.surfaceHover,
        borderWidth: 1,
        borderColor: BrandColors.surfaceBorder,
    },
    followButtonText: {
        color: BrandColors.white,
        fontSize: 14,
        fontWeight: '600',
    },
    followingButtonText: {
        color: BrandColors.white,
    },
});
