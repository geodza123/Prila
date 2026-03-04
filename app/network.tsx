import UserList from '@/components/UserList';
import { BrandColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TabType = 'followers' | 'following';

const { width } = Dimensions.get('window');

export default function NetworkScreen() {
    const router = useRouter();
    const { initialTab } = useLocalSearchParams<{ initialTab?: string }>();
    const [activeTab, setActiveTab] = useState<TabType>(
        (initialTab as TabType) === 'following' ? 'following' : 'followers'
    );

    // Fetch data based on active tab
    const {
        data: followersData,
        isLoading: followersLoading,
        refetch: refetchFollowers,
        isRefetching: isRefetchingFollowers,
    } = useQuery({
        queryKey: ['my-followers'],
        queryFn: () => api.getMyFollowers(),
    });

    const {
        data: followingData,
        isLoading: followingLoading,
        refetch: refetchFollowing,
        isRefetching: isRefetchingFollowing,
    } = useQuery({
        queryKey: ['my-following'],
        queryFn: () => api.getMyFollowing(),
    });

    const handleBack = () => {
        router.back();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Stack.Screen
                options={{
                    headerShown: false,
                }}
            />
            <StatusBar style="light" />

            {/* Custom Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Сеть контактов</Text>
                <View style={styles.headerRight} />
            </View>

            {/* Custom Tabs */}
            <View style={styles.tabsContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'followers' && styles.activeTab]}
                    onPress={() => setActiveTab('followers')}
                    activeOpacity={0.7}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'followers' && styles.activeTabText,
                        ]}
                    >
                        Подписчики
                        {followersData && ` (${followersData.followers.length})`}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'following' && styles.activeTab]}
                    onPress={() => setActiveTab('following')}
                    activeOpacity={0.7}
                >
                    <Text
                        style={[
                            styles.tabText,
                            activeTab === 'following' && styles.activeTabText,
                        ]}
                    >
                        Подписки
                        {followingData && ` (${followingData.following.length})`}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* List Content */}
            <View style={styles.content}>
                {activeTab === 'followers' ? (
                    <UserList
                        users={followersData?.followers || []}
                        loading={followersLoading}
                        onRefresh={refetchFollowers}
                        isRefreshing={isRefetchingFollowers}
                        emptyText="У вас пока нет подписчиков"
                    />
                ) : (
                    <UserList
                        users={followingData?.following || []}
                        loading={followingLoading}
                        onRefresh={refetchFollowing}
                        isRefreshing={isRefetchingFollowing}
                        emptyText="Вы пока ни на кого не подписались"
                    />
                )}
            </View>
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
        borderBottomColor: BrandColors.surfaceBorder,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: BrandColors.white,
    },
    headerRight: {
        width: 40,
    },
    tabsContainer: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: BrandColors.surfaceBorder,
        backgroundColor: BrandColors.dark,
    },
    tab: {
        flex: 1,
        paddingVertical: 16,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: BrandColors.primary,
    },
    tabText: {
        fontSize: 15,
        fontWeight: '600',
        color: BrandColors.gray,
    },
    activeTabText: {
        color: BrandColors.white,
    },
    content: {
        flex: 1,
    },
});
