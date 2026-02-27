import { BrandColors } from '@/constants/theme'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Poll } from '@/lib/apiTypes'
import { Ionicons } from '@expo/vector-icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef, useState } from 'react'
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'

const { width: SCREEN_WIDTH } = Dimensions.get('window')
const CARD_WIDTH = SCREEN_WIDTH - 32
const CARD_HEIGHT = 200

interface DidYouKnowCarouselProps {
    onVote?: () => void
}

export default function DidYouKnowCarousel({ onVote }: DidYouKnowCarouselProps) {
    const { user, refreshUser } = useAuth()
    const queryClient = useQueryClient()
    const [activeIndex, setActiveIndex] = useState(0)
    const flatListRef = useRef<FlatList>(null)

    const { data: facts, isLoading } = useQuery({
        queryKey: ['didyouknow-facts'],
        queryFn: () => api.getDidYouKnowFacts(),
    })

    if (isLoading || !facts?.length) return null

    return (
        <View style={styles.container}>
            {/* Заголовок секции */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionIcon}></Text>
                <Text style={styles.sectionTitle}>А вы знали?</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>{facts.length}</Text>
                </View>
            </View>

            {/* Карусель */}
            <FlatList
                ref={flatListRef}
                data={facts}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                snapToInterval={CARD_WIDTH + 12}
                decelerationRate="fast"
                contentContainerStyle={{ paddingHorizontal: 16 }}
                keyExtractor={(item) => item.id}
                onMomentumScrollEnd={(e) => {
                    const index = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + 12))
                    setActiveIndex(index)
                }}
                renderItem={({ item }) => (
                    <FactCard fact={item} onVote={() => { refreshUser(); onVote?.() }} />
                )}
            />

            {/* Пагинация */}
            {facts.length > 1 && (
                <View style={styles.pagination}>
                    {facts.map((_, i) => (
                        <View
                            key={i}
                            style={[styles.dot, i === activeIndex && styles.dotActive]}
                        />
                    ))}
                </View>
            )}
        </View>
    )
}

// Карточка отдельного факта
function FactCard({ fact, onVote }: { fact: Poll; onVote: () => void }) {
    const queryClient = useQueryClient()
    const [voted, setVoted] = useState(fact.hasVoted || false)
    const [selectedOptionId, setSelectedOptionId] = useState<string | null>(fact.votedOptionId || null)
    const [localExplanation, setLocalExplanation] = useState<string | null>(fact.explanation || null)
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
    const fadeAnim = useRef(new Animated.Value(0)).current

    // Определяем правильность при начальной загрузке
    React.useEffect(() => {
        if (fact.hasVoted && fact.correctOptionId) {
            setIsCorrect(fact.votedOptionId === fact.correctOptionId)
        }
    }, [])

    const voteMutation = useMutation({
        mutationFn: ({ pollId, optionId }: { pollId: string; optionId: string }) =>
            api.vote({ pollId, optionId }),
        onSuccess: (_, variables) => {
            setVoted(true)
            setSelectedOptionId(variables.optionId)
            const correct = variables.optionId === fact.correctOptionId
            setIsCorrect(correct)

            // Анимация появления explanation
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start()

            queryClient.invalidateQueries({ queryKey: ['didyouknow-facts'] })
            queryClient.invalidateQueries({ queryKey: ['polls'] })
            onVote()
        },
    })

    const handleVote = (optionId: string) => {
        if (voted || voteMutation.isPending) return
        voteMutation.mutate({ pollId: fact.id, optionId })
    }

    // Градиентные цвета по индексу
    const gradients: [string, string][] = [
        ['#667EEA', '#764BA2'],
        ['#F093FB', '#F5576C'],
        ['#4FACFE', '#00F2FE'],
        ['#43E97B', '#38F9D7'],
        ['#FA709A', '#FEE140'],
    ]
    const factIndex = fact.options?.length ? fact.id.charCodeAt(0) % gradients.length : 0
    const gradient = gradients[factIndex]

    return (
        <View style={styles.cardWrapper}>
            <LinearGradient
                colors={gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.card}
            >
                {/* Декоративные элементы */}
                <View style={styles.decorCircle1} />
                <View style={styles.decorCircle2} />

                {/* Вопрос */}
                <Text style={styles.factTitle}>{fact.title}</Text>

                {!voted ? (
                    // Кнопки ответа
                    <View style={styles.optionsRow}>
                        {fact.options?.map((opt) => (
                            <TouchableOpacity
                                key={opt.id}
                                style={styles.optionBtn}
                                onPress={() => handleVote(opt.id)}
                                disabled={voteMutation.isPending}
                                activeOpacity={0.7}
                            >
                                {voteMutation.isPending ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.optionText}>{opt.text}</Text>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                ) : (
                    // Результат после голосования
                    <Animated.View style={[styles.resultContainer, { opacity: voted ? 1 : fadeAnim }]}>
                        <View style={styles.resultHeader}>
                            <Ionicons
                                name={isCorrect ? 'checkmark-circle' : 'close-circle'}
                                size={22}
                                color="#fff"
                            />
                            <Text style={styles.resultText}>
                                {isCorrect ? 'Верно! +15 XP' : 'Неверно!'}
                            </Text>
                        </View>
                        {(localExplanation || fact.explanation) && (
                            <Text style={styles.explanationText} numberOfLines={3}>
                                {localExplanation || fact.explanation}
                            </Text>
                        )}
                    </Animated.View>
                )}
            </LinearGradient>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
        gap: 8,
    },
    sectionIcon: {
        fontSize: 22,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#fff',
    },
    badge: {
        backgroundColor: BrandColors.surfaceHover,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    badgeText: {
        fontSize: 13,
        color: '#aaa',
        fontWeight: '600',
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
        gap: 6,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: BrandColors.surfaceHover,
    },
    dotActive: {
        backgroundColor: BrandColors.primary,
        width: 18,
    },
    cardWrapper: {
        width: CARD_WIDTH,
        marginRight: 12,
    },
    card: {
        borderRadius: 20,
        padding: 20,
        height: CARD_HEIGHT,
        justifyContent: 'space-between',
        overflow: 'hidden',
    },
    decorCircle1: {
        position: 'absolute',
        top: -30,
        right: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: BrandColors.surfaceHover,
    },
    decorCircle2: {
        position: 'absolute',
        bottom: -20,
        left: -20,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: BrandColors.surfaceHover,
    },
    factTitle: {
        fontSize: 16,
        fontWeight: '800',
        color: '#fff',
        lineHeight: 24,
        textShadowColor: 'rgba(0,0,0,0.2)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    optionsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    optionBtn: {
        flex: 1,
        backgroundColor: BrandColors.glow,
        paddingVertical: 12,
        borderRadius: 14,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: BrandColors.surfaceBorder,
    },
    optionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    resultContainer: {
        gap: 6,
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    resultText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
    explanationText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 13,
        lineHeight: 18,
    },
})
