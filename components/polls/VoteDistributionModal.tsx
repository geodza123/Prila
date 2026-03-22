import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Dimensions, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Path, Stop, Circle, Line, Text as SvgText } from 'react-native-svg';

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

interface DistributionPoint {
    value: number;
    label: string;
    count: number;
    percentage: number;
}

/**
 * Интерполяция Catmull-Rom для построения плавного SVG-пути через набор точек.
 * Результат — сплайн, проходящий точно через все data-точки.
 */
function buildSmoothPath(
    points: { x: number; y: number }[],
    chartHeight: number,
): string {
    if (points.length === 0) return '';
    if (points.length === 1) {
        return `M ${points[0].x} ${chartHeight} L ${points[0].x} ${points[0].y} L ${points[0].x} ${chartHeight}`;
    }

    // Catmull-Rom → cubic Bezier
    const tension = 0.3;
    let d = `M ${points[0].x} ${points[0].y}`;

    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(i - 1, 0)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(i + 2, points.length - 1)];

        const cp1x = p1.x + (p2.x - p0.x) * tension;
        const cp1y = p1.y + (p2.y - p0.y) * tension;
        const cp2x = p2.x - (p3.x - p1.x) * tension;
        const cp2y = p2.y - (p3.y - p1.y) * tension;

        d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    return d;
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

    // Реальное кол-во голосов из суммы option.voteCount (надёжнее, чем проп totalVotes)
    const actualTotalVotes = useMemo(() => {
        return options.reduce((sum, opt) => sum + (opt.voteCount || 0), 0);
    }, [options]);

    // Собираем данные о распределении — по каждому значению шкалы
    const distribution = useMemo((): DistributionPoint[] => {
        const values = options.map((opt) => parseInt(opt.text.trim(), 10)).filter((v) => !isNaN(v));
        if (values.length === 0) return [];

        const minVal = Math.min(...values);
        const maxVal = Math.max(...values);
        const total = actualTotalVotes || 1;

        if (isLargeScale) {
            const bucketSize = 10;
            const result: DistributionPoint[] = [];
            for (let start = Math.floor((minVal - 1) / bucketSize) * bucketSize + 1; start <= maxVal; start += bucketSize) {
                const end = start + bucketSize - 1;
                let count = 0;
                options.forEach((opt) => {
                    const v = parseInt(opt.text.trim(), 10);
                    if (v >= start && v <= end) count += opt.voteCount;
                });
                result.push({
                    value: Math.round((start + end) / 2),
                    label: `${start}-${end}`,
                    count,
                    percentage: Math.round((count / total) * 100),
                });
            }
            return result;
        }

        // Для малой шкалы (1-10): каждое значение — отдельная точка
        const result: DistributionPoint[] = [];
        for (let i = minVal; i <= maxVal; i++) {
            const option = options.find((opt) => parseInt(opt.text.trim(), 10) === i);
            result.push({
                value: i,
                label: String(i),
                count: option?.voteCount || 0,
                percentage: option ? Math.round((option.voteCount / total) * 100) : 0,
            });
        }
        return result;
    }, [options, actualTotalVotes, isLargeScale]);

    // Пиковая точка
    const peakPoint = useMemo(() => {
        if (distribution.length === 0) return null;
        return distribution.reduce((max, p) => (p.percentage > max.percentage ? p : max), distribution[0]);
    }, [distribution]);

    // Голос пользователя
    const userSelectedValue = useMemo(() => {
        if (!selectedOptionId) return null;
        const userOption = options.find((o) => o.id === selectedOptionId);
        if (!userOption) return null;
        return parseInt(userOption.text.trim(), 10);
    }, [selectedOptionId, options]);

    // --- Параметры графика ---
    const CHART_WIDTH = SCREEN_WIDTH * 0.92 - 40; // ширина модалки минус padding
    const CHART_HEIGHT = 160;
    const PADDING_TOP = 30;   // место для лейбла пика
    const PADDING_BOTTOM = 30; // место для меток оси X

    // Построение точек для кривой
    const chartPoints = useMemo(() => {
        if (distribution.length === 0) return [];
        const maxPct = Math.max(...distribution.map((d) => d.percentage), 1);

        return distribution.map((point, index) => ({
            x: distribution.length === 1
                ? CHART_WIDTH / 2
                : (index / (distribution.length - 1)) * CHART_WIDTH,
            y: PADDING_TOP + CHART_HEIGHT - (point.percentage / maxPct) * CHART_HEIGHT,
            ...point,
        }));
    }, [distribution, CHART_WIDTH]);

    // SVG path — плавная кривая + заливка до нижней линии
    const { linePath, areaPath } = useMemo(() => {
        if (chartPoints.length === 0) return { linePath: '', areaPath: '' };

        const baseY = PADDING_TOP + CHART_HEIGHT;
        const line = buildSmoothPath(chartPoints, baseY);
        // Область заливки: линия + замыкание вниз
        const area = line + ` L ${chartPoints[chartPoints.length - 1].x} ${baseY} L ${chartPoints[0].x} ${baseY} Z`;

        return { linePath: line, areaPath: area };
    }, [chartPoints]);

    // Позиция пика на графике
    const peakChartPoint = useMemo(() => {
        if (!peakPoint || chartPoints.length === 0) return null;
        return chartPoints.find((cp) => cp.value === peakPoint.value) || null;
    }, [peakPoint, chartPoints]);

    // X-метки — показываем крайние + несколько промежуточных
    const xLabels = useMemo(() => {
        if (distribution.length <= 5) return distribution;
        // Показываем ~5 равномерно
        const step = Math.max(1, Math.floor(distribution.length / 4));
        const labels: DistributionPoint[] = [distribution[0]];
        for (let i = step; i < distribution.length - 1; i += step) {
            labels.push(distribution[i]);
        }
        labels.push(distribution[distribution.length - 1]);
        return labels;
    }, [distribution]);

    const totalSvgHeight = PADDING_TOP + CHART_HEIGHT + PADDING_BOTTOM;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                <View style={styles.modalContent}>
                    <LinearGradient
                        colors={['rgba(30, 30, 30, 0.98)', 'rgba(20, 20, 20, 0.98)']}
                        style={styles.modalGradient}
                    >
                        {/* Заголовок */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Распределение голосов</Text>
                            <Pressable onPress={onClose} style={styles.closeButton}>
                                <Ionicons name="close" size={24} color={BrandColors.white} />
                            </Pressable>
                        </View>

                        {/* Статистика */}
                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statValue}>{actualTotalVotes}</Text>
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

                        {/* Плавный график-кривая */}
                        {chartPoints.length > 0 ? (
                            <View style={styles.chartWrapper}>
                                <Svg width={CHART_WIDTH} height={totalSvgHeight}>
                                    <Defs>
                                        <SvgGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                                            <Stop offset="0" stopColor={BrandColors.primary} stopOpacity="0.5" />
                                            <Stop offset="1" stopColor={BrandColors.primary} stopOpacity="0.02" />
                                        </SvgGradient>
                                        <SvgGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                                            <Stop offset="0" stopColor={BrandColors.primaryLight || '#a78bfa'} stopOpacity="0.6" />
                                            <Stop offset="0.5" stopColor={BrandColors.primary} stopOpacity="1" />
                                            <Stop offset="1" stopColor={BrandColors.primaryLight || '#a78bfa'} stopOpacity="0.6" />
                                        </SvgGradient>
                                    </Defs>

                                    {/* Ось X */}
                                    <Line
                                        x1={0}
                                        y1={PADDING_TOP + CHART_HEIGHT}
                                        x2={CHART_WIDTH}
                                        y2={PADDING_TOP + CHART_HEIGHT}
                                        stroke="rgba(255,255,255,0.15)"
                                        strokeWidth={1}
                                    />

                                    {/* Заливка под кривой */}
                                    <Path d={areaPath} fill="url(#areaGrad)" />

                                    {/* Линия кривой */}
                                    <Path
                                        d={linePath}
                                        fill="none"
                                        stroke="url(#lineGrad)"
                                        strokeWidth={2.5}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />

                                    {/* Точка пика + лейбл процента */}
                                    {peakChartPoint && peakChartPoint.percentage > 0 && (
                                        <>
                                            {/* Вертикальная пунктирная линия от пика */}
                                            <Line
                                                x1={peakChartPoint.x}
                                                y1={peakChartPoint.y}
                                                x2={peakChartPoint.x}
                                                y2={PADDING_TOP + CHART_HEIGHT}
                                                stroke={BrandColors.primary}
                                                strokeWidth={1}
                                                strokeDasharray="4,4"
                                                opacity={0.5}
                                            />
                                            {/* Точка пика */}
                                            <Circle
                                                cx={peakChartPoint.x}
                                                cy={peakChartPoint.y}
                                                r={5}
                                                fill={BrandColors.primary}
                                                stroke={BrandColors.dark}
                                                strokeWidth={2}
                                            />
                                            {/* Процент над пиком */}
                                            <SvgText
                                                x={peakChartPoint.x}
                                                y={peakChartPoint.y - 12}
                                                fontSize={14}
                                                fontWeight="700"
                                                fill={BrandColors.primary}
                                                textAnchor="middle"
                                            >
                                                {peakChartPoint.percentage}%
                                            </SvgText>
                                        </>
                                    )}

                                    {/* Метки оси X */}
                                    {xLabels.map((dp) => {
                                        const point = chartPoints.find((cp) => cp.value === dp.value);
                                        if (!point) return null;
                                        return (
                                            <SvgText
                                                key={dp.value}
                                                x={point.x}
                                                y={PADDING_TOP + CHART_HEIGHT + 18}
                                                fontSize={11}
                                                fill="rgba(255,255,255,0.5)"
                                                textAnchor="middle"
                                            >
                                                {dp.label}
                                            </SvgText>
                                        );
                                    })}

                                    {/* Маркер голоса пользователя */}
                                    {userSelectedValue !== null && (() => {
                                        const userPoint = chartPoints.find((cp) => {
                                            if (isLargeScale) {
                                                return userSelectedValue >= cp.value - 4 && userSelectedValue <= cp.value + 5;
                                            }
                                            return cp.value === userSelectedValue;
                                        });
                                        if (!userPoint) return null;
                                        return (
                                            <>
                                                <Circle
                                                    cx={userPoint.x}
                                                    cy={userPoint.y}
                                                    r={4}
                                                    fill="#10B981"
                                                    stroke={BrandColors.dark}
                                                    strokeWidth={2}
                                                />
                                            </>
                                        );
                                    })()}
                                </Svg>
                            </View>
                        ) : (
                            <View style={styles.emptyChart}>
                                <Text style={styles.emptyText}>Нет данных для отображения</Text>
                            </View>
                        )}

                        {/* Легенда */}
                        <View style={styles.legend}>
                            <View style={styles.legendItem}>
                                <View style={[styles.legendDot, { backgroundColor: BrandColors.primary }]} />
                                <Text style={styles.legendText}>Пик ({peakPoint?.percentage || 0}%)</Text>
                            </View>
                            {userSelectedValue !== null && (
                                <View style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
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
        color: 'rgba(255,255,255,0.5)',
        marginTop: 2,
    },
    statDivider: {
        width: 1,
        height: 32,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    chartWrapper: {
        alignItems: 'center',
        marginBottom: 8,
    },
    emptyChart: {
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: 14,
    },
    legend: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        marginTop: 8,
        paddingTop: 14,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    legendText: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.5)',
    },
});
