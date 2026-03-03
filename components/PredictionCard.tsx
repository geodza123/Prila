import { BrandColors, SharedStyles } from '@/constants/theme';
import { Prediction } from '@/hooks/usePredictions';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PredictionCardProps {
    prediction: Prediction;
    onPlaceBet: (predictionId: string, optionId: string, amount: number) => void;
    onResolve?: (predictionId: string, winnerOptionId: string) => void;
    currentUserId?: string;
    isBetting?: boolean;
}

export default function PredictionCard({
    prediction,
    onPlaceBet,
    onResolve,
    currentUserId,
    isBetting,
}: PredictionCardProps) {
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [betAmount, setBetAmount] = useState('');
    const [showBetInput, setShowBetInput] = useState(false);

    const isAuthor = prediction.userId === currentUserId;
    const isActive = prediction.status === 'active';
    const isResolved = prediction.status === 'resolved';
    const hasBet = !!prediction.userBet;
    const deadlineDate = new Date(prediction.deadline);
    const isPastDeadline = deadlineDate < new Date();
    const totalPool = prediction.totalPool;

    const timeLeft = getTimeLeft(deadlineDate);

    const handleOptionSelect = (optionId: string) => {
        if (!isActive || hasBet) return;
        if (selectedOption === optionId) {
            setShowBetInput(false);
            setSelectedOption(null);
        } else {
            setSelectedOption(optionId);
            setShowBetInput(true);
        }
    };

    const handlePlaceBet = () => {
        const amount = parseInt(betAmount);
        if (!selectedOption || isNaN(amount) || amount < 10 || amount > 100) {
            Alert.alert('Ошибка', 'Ставка от 10 до 100 XP');
            return;
        }
        onPlaceBet(prediction.id, selectedOption, amount);
        setShowBetInput(false);
        setSelectedOption(null);
        setBetAmount('');
    };

    const handleResolve = (optionId: string) => {
        Alert.alert(
            'Резолвить пари',
            `Объявить этот вариант победителем?`,
            [
                { text: 'Отмена', style: 'cancel' },
                { text: 'Да', onPress: () => onResolve?.(prediction.id, optionId) },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[BrandColors.darkElevated, '#0A0A2A', '#0D0D35']}
                style={styles.card}
            >
                {/* Хедер */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>
                                {prediction.user?.username?.[0]?.toUpperCase() || '?'}
                            </Text>
                        </View>
                        <View>
                            <Text style={styles.username}>{prediction.user?.username || 'Аноним'}</Text>
                            <Text style={styles.date}>{formatDate(prediction.createdAt)}</Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, isResolved && styles.resolvedBadge]}>
                        <Text style={styles.statusText}>
                            {isResolved ? 'Завершено' : isPastDeadline ? 'Ожидает' : 'Активно'}
                        </Text>
                    </View>
                </View>

                {/* Заголовок */}
                <Text style={styles.title}>{prediction.title}</Text>

                {/* Банк и дедлайн */}
                <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                        <Ionicons name="diamond" size={16} color="#fbbf24" />
                        <Text style={styles.infoText}>{totalPool} XP</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Ionicons name="people" size={16} color="#94a3b8" />
                        <Text style={styles.infoText}>{prediction._count?.bets || 0} ставок</Text>
                    </View>
                    <View style={styles.infoItem}>
                        <Ionicons name="time" size={16} color="#94a3b8" />
                        <Text style={styles.infoText}>{timeLeft}</Text>
                    </View>
                </View>

                {isActive && !hasBet && (
                    <Text style={{ color: '#94a3b8', fontSize: 13, marginBottom: 8, marginTop: 4, textAlign: 'center' }}>
                        Нажмите на вариант, чтобы сделать ставку
                    </Text>
                )}

                {/* Варианты */}
                <View style={styles.optionsContainer}>
                    {prediction.options.map((option) => {
                        const percentage = totalPool > 0
                            ? Math.round((option.totalBets / totalPool) * 100)
                            : 0;
                        const isWinner = prediction.winnerOptionId === option.id;
                        const isUserBet = prediction.userBet?.optionId === option.id;
                        const isSelected = selectedOption === option.id;

                        return (
                            <TouchableOpacity
                                key={option.id}
                                style={[
                                    styles.optionButton,
                                    isSelected && styles.optionSelected,
                                    isWinner && styles.optionWinner,
                                    isUserBet && !isResolved && styles.optionUserBet,
                                ]}
                                onPress={() => isActive && !hasBet ? handleOptionSelect(option.id) :
                                    (isAuthor && isPastDeadline && isActive ? handleResolve(option.id) : null)}
                                activeOpacity={isActive ? 0.7 : 1}
                                disabled={!isActive || (hasBet && !isAuthor)}
                            >
                                {/* Прогресс-бар */}
                                {totalPool > 0 && (
                                    <View
                                        style={[
                                            styles.progressBar,
                                            { width: `${percentage}%` },
                                            isWinner && styles.progressBarWinner,
                                        ]}
                                    />
                                )}
                                <View style={styles.optionContent}>
                                    <View style={styles.optionLeft}>
                                        {isWinner && <Text style={{ marginRight: 6 }}></Text>}
                                        {isUserBet && !isResolved && <Text style={{ marginRight: 6 }}></Text>}
                                        <Text style={[styles.optionText, isWinner && styles.optionTextWinner]}>
                                            {option.text}
                                        </Text>
                                    </View>
                                    <View style={styles.optionRight}>
                                        {option.totalBets > 0 && (
                                            <Text style={styles.optionBets}>{option.totalBets} XP</Text>
                                        )}
                                        {totalPool > 0 && (
                                            <Text style={styles.optionPercentage}>{percentage}%</Text>
                                        )}
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Поле ввода ставки */}
                {showBetInput && isActive && !hasBet && (
                    <View style={styles.betInputContainer}>
                        <Text style={styles.betLabel}>Сколько XP ставишь? (10-100)</Text>
                        <View style={styles.betRow}>
                            {[10, 25, 50, 100].map(amount => (
                                <TouchableOpacity
                                    key={amount}
                                    style={[styles.quickBet, betAmount === String(amount) && styles.quickBetActive]}
                                    onPress={() => setBetAmount(String(amount))}
                                >
                                    <Text style={[styles.quickBetText, betAmount === String(amount) && styles.quickBetTextActive]}>
                                        {amount}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={styles.betActions}>
                            <TextInput
                                style={styles.betInput}
                                value={betAmount}
                                onChangeText={setBetAmount}
                                keyboardType="numeric"
                                placeholder="XP"
                                placeholderTextColor="#666"
                                maxLength={3}
                            />
                            <TouchableOpacity
                                style={[styles.betButton, (!betAmount || isBetting) && styles.betButtonDisabled]}
                                onPress={handlePlaceBet}
                                disabled={!betAmount || isBetting}
                            >
                                <Text style={styles.betButtonText}>
                                    {isBetting ? '...' : 'Поставить'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Ваша ставка */}
                {hasBet && (
                    <View style={styles.userBetInfo}>
                        <Text style={styles.userBetText}>
                            🎲 Ваша ставка: {prediction.userBet?.amount} XP
                        </Text>
                    </View>
                )}

                {/* Кнопка резолва для автора */}
                {isAuthor && isPastDeadline && isActive && (
                    <View style={styles.resolveHint}>
                        <Ionicons name="information-circle" size={16} color="#fbbf24" />
                        <Text style={styles.resolveHintText}>
                            Нажмите на победивший вариант для резолва
                        </Text>
                    </View>
                )}
            </LinearGradient>
        </View>
    );
}

function getTimeLeft(deadline: Date): string {
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    if (diff <= 0) return 'Истекло';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}д ${hours}ч`;
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return `${hours}ч ${minutes}м`;
    return `${minutes}м`;
}

function formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
        ...SharedStyles.neonGlow,
    },
    card: {
        width: '100%',
        borderRadius: 24,
        padding: 20,
        maxHeight: SCREEN_HEIGHT * 0.75,
        ...SharedStyles.neonBorder,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: BrandColors.primaryDark,
        justifyContent: 'center',
        alignItems: 'center',
        ...SharedStyles.neonBorder,
    },
    avatarText: {
        color: '#a78bfa',
        fontWeight: '700',
        fontSize: 16,
    },
    username: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 13,
    },
    date: {
        color: '#64748b',
        fontSize: 13,
    },
    statusBadge: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    resolvedBadge: {
        backgroundColor: 'rgba(148, 163, 184, 0.15)',
    },
    statusText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    title: {
        color: '#fff',
        fontSize: 22,
        fontWeight: '700',
        marginBottom: 12,
        lineHeight: 28,
    },
    infoRow: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 16,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    infoText: {
        color: '#94a3b8',
        fontSize: 13,
        fontWeight: '500',
    },
    optionsContainer: {
        gap: 8,
    },
    optionButton: {
        borderRadius: 14,
        borderWidth: 1,
        borderColor: BrandColors.surfaceBorder,
        backgroundColor: BrandColors.surface,
        overflow: 'hidden',
        position: 'relative',
    },
    optionSelected: {
        borderColor: BrandColors.primary,
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
    },
    optionWinner: {
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    optionUserBet: {
        borderColor: '#fbbf24',
        backgroundColor: 'rgba(251, 191, 36, 0.08)',
    },
    progressBar: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        backgroundColor: 'rgba(139, 92, 246, 0.12)',
        borderRadius: 14,
    },
    progressBarWinner: {
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
    },
    optionContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        zIndex: 1,
    },
    optionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    optionText: {
        color: '#e2e8f0',
        fontSize: 16,
        fontWeight: '500',
    },
    optionTextWinner: {
        color: '#22c55e',
        fontWeight: '700',
    },
    optionRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    optionBets: {
        color: '#fbbf24',
        fontSize: 13,
        fontWeight: '600',
    },
    optionPercentage: {
        color: '#94a3b8',
        fontSize: 13,
        fontWeight: '600',
    },
    betInputContainer: {
        marginTop: 16,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 16,
        padding: 16,
    },
    betLabel: {
        color: '#94a3b8',
        fontSize: 13,
        marginBottom: 10,
    },
    betRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    quickBet: {
        flex: 1,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: BrandColors.surfaceBorder,
        alignItems: 'center',
    },
    quickBetActive: {
        borderColor: BrandColors.primary,
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
    },
    quickBetText: {
        color: '#94a3b8',
        fontWeight: '600',
        fontSize: 13,
    },
    quickBetTextActive: {
        color: '#a78bfa',
    },
    betActions: {
        flexDirection: 'row',
        gap: 10,
    },
    betInput: {
        flex: 1,
        backgroundColor: BrandColors.surfaceHover,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    betButton: {
        backgroundColor: BrandColors.primary,
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 10,
        justifyContent: 'center',
    },
    betButtonDisabled: {
        opacity: 0.5,
    },
    betButtonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 13,
    },
    userBetInfo: {
        marginTop: 12,
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    userBetText: {
        color: '#fbbf24',
        fontSize: 13,
        fontWeight: '600',
    },
    resolveHint: {
        marginTop: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    resolveHintText: {
        color: '#fbbf24',
        fontSize: 13,
        fontWeight: '500',
    },
});
