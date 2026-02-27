import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Dimensions, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VoteDistributionModalProps {
    visible: boolean;
    onClose: () => void;
    options: PollOption[];
    totalVotes: number;
    averageValue: number | null;
    selectedOptionId?: string;
    isLargeScale: boolean;
}

interface DistributionBucket {
    label: string;
    range: { min: number; max: number };
    count: number;
    percentage: number;
}

export default function VoteDistributionModal({
    visible,
    onClose,
    options,
    totalVotes,
    averageValue,
    selectedOptionId,
    isLargeScale,
}: VoteDistributionModalProps) {
    // Calculate distribution buckets
    const distribution = useMemo(() => {
        if (!isLargeScale) {
            // For small scale (1-10), create full range showing all values
            const values = options.map((opt) => parseInt(opt.text.trim(), 10)).filter((v) => !isNaN(v));
            if (values.length === 0) return [];

            const minVal = Math.min(...values);
            const maxVal = Math.max(...values);

            // Create buckets for each value in range
            const buckets: DistributionBucket[] = [];
            for (let i = minVal; i <= maxVal; i++) {
                const option = options.find((opt) => parseInt(opt.text.trim(), 10) === i);
                buckets.push({
                    label: String(i),
                    range: { min: i, max: i },
                    count: option?.voteCount || 0,
                    percentage: totalVotes > 0 && option ? Math.round((option.voteCount / totalVotes) * 100) : 0,
                });
            }
            return buckets;
        }

        // For large scale (1-100), group into buckets
        const buckets: DistributionBucket[] = [
            { label: '1-10', range: { min: 1, max: 10 }, count: 0, percentage: 0 },
            { label: '11-20', range: { min: 11, max: 20 }, count: 0, percentage: 0 },
            { label: '21-30', range: { min: 21, max: 30 }, count: 0, percentage: 0 },
            { label: '31-40', range: { min: 31, max: 40 }, count: 0, percentage: 0 },
            { label: '41-50', range: { min: 41, max: 50 }, count: 0, percentage: 0 },
            { label: '51-60', range: { min: 51, max: 60 }, count: 0, percentage: 0 },
            { label: '61-70', range: { min: 61, max: 70 }, count: 0, percentage: 0 },
            { label: '71-80', range: { min: 71, max: 80 }, count: 0, percentage: 0 },
            { label: '81-90', range: { min: 81, max: 90 }, count: 0, percentage: 0 },
            { label: '91-100', range: { min: 91, max: 100 }, count: 0, percentage: 0 },
        ];

        options.forEach((opt) => {
            const value = parseInt(opt.text.trim(), 10);
            const bucket = buckets.find((b) => value >= b.range.min && value <= b.range.max);
            if (bucket) {
                bucket.count += opt.voteCount;
            }
        });

        // Calculate percentages
        buckets.forEach((bucket) => {
            bucket.percentage = totalVotes > 0 ? Math.round((bucket.count / totalVotes) * 100) : 0;
        });

        return buckets;
    }, [options, totalVotes, isLargeScale]);

    // Get max percentage for scaling bars
    const maxPercentage = useMemo(() => {
        return Math.max(...distribution.map((d) => d.percentage), 1);
    }, [distribution]);

    // Get user's selected value
    const userSelectedValue = useMemo(() => {
        if (!selectedOptionId) return null;
        const userOption = options.find((o) => o.id === selectedOptionId);
        if (!userOption) return null;
        return parseInt(userOption.text.trim(), 10);
    }, [selectedOptionId, options]);

    // Check if a bucket contains user's vote
    const isUserBucket = (bucket: DistributionBucket) => {
        if (userSelectedValue === null) return false;
        return userSelectedValue >= bucket.range.min && userSelectedValue <= bucket.range.max;
    };

    const BAR_WIDTH = 40;
    const BAR_MAX_HEIGHT = 140;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                {/* Backdrop for closing */}
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                {/* Modal Content */}
                <View style={styles.modalContent}>
                    <LinearGradient
                        colors={['rgba(30, 30, 30, 0.98)', 'rgba(20, 20, 20, 0.98)']}
                        style={styles.modalGradient}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Распределение голосов</Text>
                            <Pressable onPress={onClose} style={styles.closeButton}>
                                <Ionicons name="close" size={24} color={BrandColors.white} />
                            </Pressable>
                        </View>

                        {/* Stats summary */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{totalVotes}</Text>
                                <Text style={styles.statLabel}>Всего голосов</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={[styles.statValue, styles.averageValue]}>
                                    {averageValue !== null ? averageValue.toFixed(1) : '-'}
                                </Text>
                                <Text style={styles.statLabel}>Средняя оценка</Text>
                            </View>
                            {selectedOptionId && (
                                <>
                                    <View style={styles.statDivider} />
                                    <View style={styles.statItem}>
                                        <Text style={[styles.statValue, styles.userValue]}>
                                            {options.find((o) => o.id === selectedOptionId)?.text || '-'}
                                        </Text>
                                        <Text style={styles.statLabel}>Ваш голос</Text>
                                    </View>
                                </>
                            )}
                        </View>

                        {/* Scroll hint */}
                        <View style={styles.scrollHint}>
                            <Ionicons name="swap-horizontal" size={16} color={BrandColors.grayLight} />
                            <Text style={styles.scrollHintText}>Свайпните для прокрутки</Text>
                        </View>

                        {/* Custom Bar Chart with horizontal scroll */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={true}
                            nestedScrollEnabled={true}
                            contentContainerStyle={styles.chartScrollContent}
                        >
                            <View style={styles.chartContainer}>
                                {/* Bars */}
                                <View style={styles.barsContainer}>
                                    {distribution.map((bucket) => {
                                        const barHeight = maxPercentage > 0
                                            ? (bucket.percentage / 100) * BAR_MAX_HEIGHT
                                            : 0;
                                        const isHighlighted = isUserBucket(bucket);

                                        return (
                                            <View key={bucket.label} style={styles.barColumn}>
                                                {/* Percentage label on top */}
                                                <Text style={[
                                                    styles.barPercentage,
                                                    isHighlighted && styles.barPercentageHighlight
                                                ]}>
                                                    {bucket.percentage > 0 ? `${bucket.percentage}%` : ''}
                                                </Text>

                                                {/* Bar */}
                                                <View style={[styles.barWrapper, { height: BAR_MAX_HEIGHT }]}>
                                                    <LinearGradient
                                                        colors={isHighlighted
                                                            ? [BrandColors.primary, BrandColors.primaryDark]
                                                            : ['rgba(255, 255, 255, 0.4)', 'rgba(255, 255, 255, 0.2)']
                                                        }
                                                        style={[
                                                            styles.bar,
                                                            {
                                                                height: Math.max(barHeight, bucket.percentage > 0 ? 8 : 4),
                                                                width: BAR_WIDTH,
                                                            },
                                                            isHighlighted && styles.barHighlight,
                                                        ]}
                                                    />
                                                </View>

                                                {/* X-axis label */}
                                                <Text style={[
                                                    styles.barLabel,
                                                    isHighlighted && styles.barLabelHighlight
                                                ]}>
                                                    {bucket.label}
                                                </Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            </View>
                        </ScrollView>

                        {/* Legend */}
                        <View style={styles.legend}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendBar, { backgroundColor: 'rgba(255, 255, 255, 0.4)' }]} />
                                <Text style={styles.legendText}>% голосов</Text>
                            </View>
                            {userSelectedValue !== null && (
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendBar, { backgroundColor: BrandColors.primary }]} />
                                    <Text style={styles.legendText}>Ваш голос</Text>
                                </View>
                            )}
                        </View>
                    </LinearGradient>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
    },
    modalContent: {
        width: SCREEN_WIDTH * 0.92,
        maxHeight: SCREEN_HEIGHT * 0.75,
        borderRadius: 20,
        overflow: 'hidden',
    },
    modalGradient: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: BrandColors.white,
    },
    closeButton: {
        padding: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderRadius: 16,
        padding: 14,
        marginBottom: 16,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: 12,
    },
    statValue: {
        fontSize: 22,
        fontWeight: '700',
        color: BrandColors.white,
    },
    averageValue: {
        color: BrandColors.primary,
    },
    userValue: {
        color: '#10B981',
    },
    statLabel: {
        fontSize: 13,
        color: BrandColors.grayLight,
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    scrollHint: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 12,
    },
    scrollHintText: {
        fontSize: 13,
        color: BrandColors.grayLight,
    },
    chartScrollContent: {
        paddingHorizontal: 10,
        paddingBottom: 10,
    },
    chartContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    barsContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        gap: 16,
    },
    barColumn: {
        alignItems: 'center',
    },
    barPercentage: {
        fontSize: 13,
        fontWeight: '600',
        color: BrandColors.grayLight,
        marginBottom: 4,
        height: 16,
    },
    barPercentageHighlight: {
        color: BrandColors.primary,
        fontWeight: '700',
    },
    barWrapper: {
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    bar: {
        borderRadius: 6,
    },
    barHighlight: {
        shadowColor: BrandColors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
        elevation: 10,
    },
    barLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: BrandColors.grayLight,
        marginTop: 8,
    },
    barLabelHighlight: {
        color: BrandColors.primary,
        fontWeight: '700',
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        marginTop: 16,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendBar: {
        width: 16,
        height: 12,
        borderRadius: 3,
    },
    legendText: {
        fontSize: 13,
        color: BrandColors.grayLight,
    },
});
