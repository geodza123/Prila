import { BrandColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { FollowUser } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FollowerItemProps {
    user: FollowUser;
    onPress: (userId: string) => void;
}

function FollowerItem({ user, onPress }: FollowerItemProps) {
    const getInitials = () => {
        if (user.username) {
            return user.username.charAt(0).toUpperCase();
        }
        if (user.email) {
            return user.email.charAt(0).toUpperCase();
        }
        return 'U';
    };

    const getDisplayName = () => {
        return user.username || user.email?.split('@')[0] || 'Пользователь';
    };

    return (
        <TouchableOpacity
            style={styles.userCard}
            onPress={() => onPress(user.id)}
            activeOpacity={0.7}
        >
            {user.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
            ) : (
                <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{getInitials()}</Text>
                </View>
            )}
            <View style={styles.userInfo}>
                <Text style={styles.username}>{getDisplayName()}</Text>
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Ionicons name="trophy" size={14} color={BrandColors.primary} />
                        <Text style={styles.statText}>Уровень {user.level}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Ionicons name="star" size={14} color={BrandColors.primary} />
                        <Text style={styles.statText}>{user.xp} XP</Text>
                    </View>
                </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={BrandColors.gray} />
        </TouchableOpacity>
    );
}

export default function FollowersScreen() {
    const router = useRouter();

    const {
        data: followersData,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ['myFollowers'],
        queryFn: () => api.getMyFollowers(),
    });

    const handleBack = () => {
        router.back();
    };

    const handleUserPress = (userId: string) => {
        router.push(`/user/${userId}`);
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Подписчики</Text>
                    <View style={styles.headerRight} />
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={BrandColors.primary} />
                    <Text style={styles.loadingText}>Загрузка...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (isError) {
        return (
            <SafeAreaView style={styles.container} edges={['top']}>
                <StatusBar style="light" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Подписчики</Text>
                    <View style={styles.headerRight} />
                </View>
                <View style={styles.centerContainer}>
                    <Ionicons name="alert-circle-outline" size={64} color={BrandColors.gray} />
                    <Text style={styles.errorText}>Ошибка загрузки</Text>
                    <Text style={styles.errorSubtext}>
                        {error instanceof Error ? error.message : 'Попробуйте позже'}
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    const followers = followersData?.followers || [];
    const isEmpty = followers.length === 0;

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Подписчики</Text>
                <View style={styles.headerRight}>
                    {!isEmpty && (
                        <View style={styles.countBadge}>
                            <Text style={styles.countText}>{followers.length}</Text>
                        </View>
                    )}
                </View>
            </View>

            {/* Content */}
            {isEmpty ? (
                <View style={styles.emptyContainer}>
                    <Ionicons name="people-outline" size={64} color={BrandColors.gray} />
                    <Text style={styles.emptyTitle}>Нет подписчиков</Text>
                    <Text style={styles.emptyDescription}>
                        Пока никто не подписался на ваш профиль
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={followers}
                    renderItem={({ item }) => (
                        <FollowerItem user={item} onPress={handleUserPress} />
                    )}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BrandColors.dark,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
    },
    headerRight: {
        width: 40,
        alignItems: 'flex-end',
    },
    countBadge: {
        backgroundColor: BrandColors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    countText: {
        fontSize: 13,
        fontWeight: '600',
        color: BrandColors.white,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: BrandColors.grayLight,
    },
    errorText: {
        marginTop: 16,
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
        textAlign: 'center',
    },
    errorSubtext: {
        marginTop: 8,
        fontSize: 13,
        color: BrandColors.gray,
        textAlign: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyTitle: {
        marginTop: 24,
        fontSize: 22,
        fontWeight: '700',
        color: BrandColors.white,
        textAlign: 'center',
    },
    emptyDescription: {
        marginTop: 12,
        fontSize: 16,
        color: BrandColors.gray,
        textAlign: 'center',
        lineHeight: 22,
    },
    listContent: {
        padding: 16,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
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
        backgroundColor: BrandColors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 22,
        fontWeight: '700',
        color: BrandColors.white,
    },
    userInfo: {
        flex: 1,
        marginLeft: 12,
    },
    username: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
        marginBottom: 4,
    },
    statsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 13,
        color: BrandColors.grayLight,
    },
});
