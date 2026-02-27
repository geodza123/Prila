import { Ionicons } from '@expo/vector-icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useState } from 'react'
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { BrandColors } from '@/constants/theme'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'

export default function CommunityQuizScreen() {
    const { id, name } = useLocalSearchParams<{ id: string; name: string }>()
    const insets = useSafeAreaInsets()
    const router = useRouter()
    const queryClient = useQueryClient()
    const { refreshUser } = useAuth()

    const [currentQuestion, setCurrentQuestion] = useState(0)
    const [answers, setAnswers] = useState<number[]>([])
    const [selectedOption, setSelectedOption] = useState<number | null>(null)

    const { data: community, isLoading } = useQuery({
        queryKey: ['community', id],
        queryFn: () => api.getCommunity(id!),
        enabled: !!id,
    })

    const joinMutation = useMutation({
        mutationFn: (allAnswers: number[]) => api.joinCommunity(id!, allAnswers),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ['communities'] })
            if (result.passed) refreshUser()
            router.replace(`/communities/success?passed=${result.passed}&correct=${result.correctCount}&total=${result.totalQuestions}&min=${result.minRequired}&xp=${result.xpEarned || 0}&name=${encodeURIComponent(name || '')}`)
        },
    })

    const questions = community?.questions || []
    const totalQuestions = questions.length
    const progress = totalQuestions > 0 ? (currentQuestion + 1) / totalQuestions : 0
    const currentQ = questions[currentQuestion]

    const handleSelectOption = (optionIndex: number) => {
        setSelectedOption(optionIndex)
    }

    const handleNext = () => {
        if (selectedOption === null) return

        const newAnswers = [...answers, selectedOption]
        setAnswers(newAnswers)

        if (currentQuestion < totalQuestions - 1) {
            setCurrentQuestion(currentQuestion + 1)
            setSelectedOption(null)
        } else {
            // Последний вопрос — отправляем
            joinMutation.mutate(newAnswers)
        }
    }

    if (isLoading) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={BrandColors.primary} style={{ marginTop: 100 }} />
            </View>
        )
    }

    if (!currentQ) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <Text style={styles.errorText}>Вопросы не найдены</Text>
            </View>
        )
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle} numberOfLines={1}>Вступить в «{name}»</Text>
                    <Text style={styles.headerSub}>Ответь на {totalQuestions} вопроса</Text>
                </View>
                <Text style={styles.headerCounter}>{currentQuestion + 1}/{totalQuestions}</Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>

            {/* Question */}
            <View style={styles.content}>
                <Text style={styles.question}>{currentQ.question}</Text>

                <View style={styles.options}>
                    {currentQ.options.map((option, i) => (
                        <TouchableOpacity
                            key={i}
                            style={[
                                styles.option,
                                selectedOption === i && styles.optionSelected
                            ]}
                            activeOpacity={0.7}
                            onPress={() => handleSelectOption(i)}
                        >
                            <View style={[styles.optionRadio, selectedOption === i && styles.optionRadioSelected]}>
                                {selectedOption === i && <View style={styles.optionRadioDot} />}
                            </View>
                            <Text style={[
                                styles.optionText,
                                selectedOption === i && styles.optionTextSelected
                            ]}>{option}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Next button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.nextBtn, selectedOption === null && styles.nextBtnDisabled]}
                    activeOpacity={0.8}
                    onPress={handleNext}
                    disabled={selectedOption === null || joinMutation.isPending}
                >
                    {joinMutation.isPending ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.nextBtnText}>
                            {currentQuestion === totalQuestions - 1 ? 'Отправить' : 'Далее'}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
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
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    headerSub: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    headerCounter: {
        fontSize: 14,
        color: '#888',
        fontWeight: '600',
    },
    progressBar: {
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginHorizontal: 16,
        borderRadius: 2,
    },
    progressFill: {
        height: '100%',
        backgroundColor: BrandColors.primary,
        borderRadius: 2,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
    },
    question: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 32,
        lineHeight: 32,
    },
    options: {
        gap: 12,
    },
    option: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.1)',
        gap: 14,
    },
    optionSelected: {
        backgroundColor: 'rgba(139,92,246,0.15)',
        borderColor: BrandColors.primary,
    },
    optionRadio: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    optionRadioSelected: {
        borderColor: BrandColors.primary,
    },
    optionRadioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: BrandColors.primary,
    },
    optionText: {
        fontSize: 16,
        color: '#ddd',
        flex: 1,
    },
    optionTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    footer: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    nextBtn: {
        backgroundColor: BrandColors.primary,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
    },
    nextBtnDisabled: {
        opacity: 0.4,
    },
    nextBtnText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    errorText: {
        color: '#888',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 100,
    },
})
