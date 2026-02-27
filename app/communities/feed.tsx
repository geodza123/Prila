import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React from 'react'
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import PollCard from '@/components/PollCard'
import { BrandColors } from '@/constants/theme'
import { useAuth } from '@/contexts/AuthContext'
import { useAddFavorite, useRemoveFavorite, useVote } from '@/hooks/usePolls'
import { api } from '@/lib/api'

export default function CommunityFeedScreen() {
    const { id, name, icon } = useLocalSearchParams<{ id: string; name: string; icon: string }>()
    const insets = useSafeAreaInsets()
    const router = useRouter()
    const { user } = useAuth()

    const { data: polls, isLoading, refetch } = useQuery({
        queryKey: ['community-polls', id],
        queryFn: () => api.getPolls({ communityId: id }),
        enabled: !!id,
    })

    const voteMutation = useVote()
    const addFavMutation = useAddFavorite()
    const removeFavMutation = useRemoveFavorite()

    const handleVote = (pollId: string, optionId: string) => {
        voteMutation.mutate({ pollId, optionId })
    }

    const handleFavorite = (pollId: string) => {
        // Логика toggle будет внутри компонента
        addFavMutation.mutate(pollId)
    }

    const handleCreatePoll = () => {
        router.push(`/create/upload-photo?communityId=${id}&communityName=${encodeURIComponent(name || '')}`)
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerIcon}>{icon || '🏘️'}</Text>
                    <Text style={styles.headerTitle} numberOfLines={1}>{name}</Text>
                </View>
                <TouchableOpacity onPress={handleCreatePoll} style={styles.addBtn}>
                    <Ionicons name="add" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* XP hint */}
            <View style={styles.xpHint}>
                <Ionicons name="star" size={14} color="#F59E0B" />
                <Text style={styles.xpHintText}>+70 XP за опрос в сообществе (обычный: +50)</Text>
            </View>

            {isLoading ? (
                <ActivityIndicator size="large" color={BrandColors.primary} style={{ marginTop: 60 }} />
            ) : !polls?.length ? (
                <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>{icon || '🏘️'}</Text>
                    <Text style={styles.emptyTitle}>Пока нет опросов</Text>
                    <Text style={styles.emptyText}>Будь первым — создай опрос!</Text>
                    <TouchableOpacity style={styles.createBtn} onPress={handleCreatePoll}>
                        <Ionicons name="add-circle" size={20} color="#fff" />
                        <Text style={styles.createBtnText}>Создать опрос</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={polls}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
                    showsVerticalScrollIndicator={false}
                    onRefresh={refetch}
                    refreshing={false}
                    renderItem={({ item }) => (
                        <PollCard
                            poll={item}
                            onVote={handleVote}
                            onFavorite={handleFavorite}
                            onFollow={() => { }}
                            onCreatorPress={() => { }}
                            isVoting={voteMutation.isPending}
                            currentUserId={user?.id}
                        />
                    )}
                />
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0A',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerCenter: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    headerIcon: {
        fontSize: 24,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    addBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: BrandColors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    xpHint: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginHorizontal: 16,
        marginBottom: 12,
        paddingVertical: 8,
        paddingHorizontal: 14,
        backgroundColor: 'rgba(245,158,11,0.1)',
        borderRadius: 10,
    },
    xpHintText: {
        fontSize: 13,
        color: '#F59E0B',
        fontWeight: '500',
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    emptyIcon: {
        fontSize: 56,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 15,
        color: '#888',
        marginBottom: 24,
    },
    createBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: BrandColors.primary,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 14,
    },
    createBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
})
