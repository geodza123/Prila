import { Ionicons } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useEffect, useRef } from 'react'
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { BrandColors } from '@/constants/theme'

export default function CommunitySuccessScreen() {
    const { passed, correct, total, min, xp, name } = useLocalSearchParams<{
        passed: string
        correct: string
        total: string
        min: string
        xp: string
        name: string
    }>()

    const insets = useSafeAreaInsets()
    const router = useRouter()
    const scaleAnim = useRef(new Animated.Value(0)).current
    const fadeAnim = useRef(new Animated.Value(0)).current

    const isPassed = passed === 'true'
    const correctCount = parseInt(correct || '0')
    const totalCount = parseInt(total || '0')
    const minRequired = parseInt(min || '0')
    const xpEarned = parseInt(xp || '0')

    useEffect(() => {
        Animated.sequence([
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 4,
                tension: 40,
                useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start()
    }, [])

    return (
        <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            <View style={styles.content}>
                {/* Icon */}
                <Animated.View style={[styles.iconContainer, {
                    transform: [{ scale: scaleAnim }],
                    backgroundColor: isPassed ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                }]}>
                    <Ionicons
                        name={isPassed ? 'checkmark-circle' : 'close-circle'}
                        size={72}
                        color={isPassed ? '#10B981' : '#EF4444'}
                    />
                </Animated.View>

                {/* Title */}
                <Animated.View style={{ opacity: fadeAnim }}>
                    <Text style={styles.title}>
                        {isPassed ? 'Добро пожаловать!' : 'Не получилось'}
                    </Text>

                    <Text style={styles.subtitle}>
                        {isPassed
                            ? `Вы вступили в «${name}»`
                            : `Нужно минимум ${minRequired} правильных ответов`
                        }
                    </Text>

                    <Text style={styles.score}>
                        {correctCount}/{totalCount} правильных ответов
                    </Text>

                    {isPassed && xpEarned > 0 && (
                        <View style={styles.xpBadge}>
                            <Ionicons name="star" size={18} color="#F59E0B" />
                            <Text style={styles.xpText}>+{xpEarned} XP</Text>
                        </View>
                    )}
                </Animated.View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
                {isPassed ? (
                    <TouchableOpacity
                        style={styles.primaryBtn}
                        activeOpacity={0.8}
                        onPress={() => router.replace('/communities')}
                    >
                        <Text style={styles.primaryBtnText}>К сообществам</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.footerButtons}>
                        <TouchableOpacity
                            style={styles.secondaryBtn}
                            activeOpacity={0.8}
                            onPress={() => router.replace('/communities')}
                        >
                            <Text style={styles.secondaryBtnText}>Назад</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.primaryBtn}
                            activeOpacity={0.8}
                            onPress={() => router.back()}
                        >
                            <Text style={styles.primaryBtnText}>Попробовать ещё</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0A0A0A',
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 28,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#aaa',
        textAlign: 'center',
        marginBottom: 16,
    },
    score: {
        fontSize: 15,
        color: '#888',
        textAlign: 'center',
    },
    xpBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(245,158,11,0.15)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 20,
        alignSelf: 'center',
    },
    xpText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#F59E0B',
    },
    footer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    footerButtons: {
        gap: 12,
    },
    primaryBtn: {
        backgroundColor: BrandColors.primary,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    secondaryBtn: {
        backgroundColor: 'rgba(255,255,255,0.08)',
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
    },
    secondaryBtnText: {
        color: '#aaa',
        fontSize: 17,
        fontWeight: '600',
    },
})
