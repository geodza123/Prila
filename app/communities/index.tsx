import { Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import React from 'react'
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { BrandColors } from '@/constants/theme'
import { api } from '@/lib/api'
import { Community } from '@/lib/apiTypes'

const { width } = Dimensions.get('window')
const CARD_WIDTH = (width - 48) / 2

/** Маппинг emoji сообществ на Ionicons */
const COMMUNITY_ICONS: Record<string, string> = {
    '🎬': 'film-outline',
    '🍕': 'restaurant-outline',
    '✈️': 'airplane-outline',
    '🚗': 'car-sport-outline',
    '👗': 'shirt-outline',
    '🎵': 'musical-notes-outline',
    '🏀': 'basketball-outline',
    '⚽': 'football-outline',
    '📷': 'camera-outline',
    '🎮': 'game-controller-outline',
    '💻': 'laptop-outline',
    '🐾': 'paw-outline',
    '🌍': 'earth-outline',
    '🏠': 'home-outline',
    '🏫': 'school-outline',
    '🌿': 'leaf-outline',
};

function getCommunityIcon(icon?: string | null): string {
    if (icon && COMMUNITY_ICONS[icon]) return COMMUNITY_ICONS[icon];
    return 'people-outline';
}

export default function CommunitiesScreen() {
    const insets = useSafeAreaInsets()
    const router = useRouter()

    const { data: communities, isLoading, refetch } = useQuery({
        queryKey: ['communities'],
        queryFn: () => api.getCommunities(),
    })

    const handlePress = (community: Community) => {
        if (community.isMember) {
            router.push(`/communities/feed?id=${community.id}&name=${encodeURIComponent(community.name)}&icon=${encodeURIComponent(community.icon || '')}`)
        } else {
            router.push(`/communities/quiz?id=${community.id}&name=${encodeURIComponent(community.name)}`)
        }
    }

    const renderCard = ({ item }: { item: Community }) => (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handlePress(item)}
        >
            {item.coverUrl ? (
                <Image source={{ uri: item.coverUrl }} style={styles.cardImage} />
            ) : (
                <View style={[styles.cardImage, styles.cardPlaceholder]}>
                    <Ionicons name={getCommunityIcon(item.icon) as any} size={48} color={BrandColors.primaryLight} />
                </View>
            )}

            <View style={styles.cardOverlay} />

            <View style={styles.cardContent}>
                <Text style={styles.cardName}>{item.name}</Text>
                <View style={styles.cardMeta}>
                    <Ionicons name="people" size={14} color="#aaa" />
                    <Text style={styles.cardMembers}>{item.membersCount}</Text>
                </View>
            </View>

            {item.isMember && (
                <View style={styles.memberBadge}>
                    <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
            )}

            {!item.isMember && (
                <View style={styles.lockBadge}>
                    <Ionicons name="lock-closed" size={14} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    )

    if (isLoading) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={BrandColors.primary} style={{ marginTop: 100 }} />
            </View>
        )
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Сообщества</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={communities}
                renderItem={renderCard}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Ionicons name="people-outline" size={48} color={BrandColors.gray} style={{ marginBottom: 12 }} />
                        <Text style={styles.emptyText}>Нет сообществ</Text>
                        <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
                            <Text style={styles.retryText}>Обновить</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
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
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#fff',
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: 40,
    },
    row: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    card: {
        width: CARD_WIDTH,
        height: CARD_WIDTH * 1.2,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#1a1a2e',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    cardPlaceholder: {
        backgroundColor: '#1a1a2e',
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardIcon: {
        fontSize: 48,
    },
    cardOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
    cardContent: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        right: 12,
    },
    cardName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 4,
    },
    cardMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    cardMembers: {
        fontSize: 13,
        color: '#aaa',
    },
    memberBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(16,185,129,0.2)',
        borderRadius: 12,
        padding: 4,
    },
    lockBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 12,
        padding: 6,
    },
    empty: {
        alignItems: 'center',
        marginTop: 80,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 12,
    },
    emptyText: {
        color: '#666',
        fontSize: 16,
    },
    retryBtn: {
        marginTop: 16,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: BrandColors.primary,
        borderRadius: 10,
    },
    retryText: {
        color: '#fff',
        fontWeight: '600',
    },
})
