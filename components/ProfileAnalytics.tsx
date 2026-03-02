import GlassView from '@/components/ui/GlassView';
import { BrandColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Маппинг категорий
const CATEGORY_LABELS: Record<string, string> = {
    auto: 'Авто',
    fashion: 'Мода',
    interior: 'Интерьер',
    food: 'Еда',
    travel: 'Путешествия',
    tech: 'Технологии',
    sport: 'Спорт',
    pets: 'Питомцы',
    other: 'Разное',
};

const PIE_COLORS = [
    '#A855F7', '#EC4899', '#3B82F6', '#10B981',
    '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#F97316',
];

interface CategoryItem {
    category: string;
    count: number;
}

interface ActivityItem {
    date: string;
    count: number;
}

interface BestPoll {
    id: string;
    title: string;
    votes: number;
}

interface ProfileAnalyticsProps {
    categoryBreakdown: CategoryItem[];
    weeklyActivity: ActivityItem[];
    bestPoll: BestPoll | null;
    totalVotesGiven: number;
    totalVotesReceived: number;
    totalPolls: number;
}

// Компактная SVG pie chart без зависимостей от chart-kit
function PieChart({ data }: { data: { name: string; count: number; color: string }[] }) {
    const total = data.reduce((sum, d) => sum + d.count, 0);
    if (total === 0) return null;

    const size = SCREEN_WIDTH - 80;
    const radius = (size / 2) - 20;
    const center = size / 2;

    let startAngle = -Math.PI / 2;
    const slices: React.ReactNode[] = [];

    data.forEach((item, idx) => {
        const fraction = item.count / total;
        const angle = fraction * 2 * Math.PI;
        const endAngle = startAngle + angle;
        const largeArc = angle > Math.PI ? 1 : 0;

        const x1 = center + radius * Math.cos(startAngle);
        const y1 = center + radius * Math.sin(startAngle);
        const x2 = center + radius * Math.cos(endAngle);
        const y2 = center + radius * Math.sin(endAngle);

        if (data.length === 1) {
            slices.push(
                <Circle key={idx} cx={center} cy={center} r={radius} fill={item.color} />
            );
        } else {
            slices.push(
                <Path
                    key={idx}
                    d={`M${center},${center} L${x1},${y1} A${radius},${radius} 0 ${largeArc},1 ${x2},${y2} Z`}
                    fill={item.color}
                />
            );
        }

        // Текст процента в центре сектора
        if (fraction >= 0.08) {
            const midAngle = startAngle + angle / 2;
            const labelR = radius * 0.65;
            const tx = center + labelR * Math.cos(midAngle);
            const ty = center + labelR * Math.sin(midAngle);
            slices.push(
                <SvgText
                    key={`t-${idx}`}
                    x={tx}
                    y={ty}
                    fill="white"
                    fontSize={12}
                    fontWeight="700"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                >
                    {Math.round(fraction * 100)}%
                </SvgText>
            );
        }

        startAngle = endAngle;
    });

    return (
        <View style={pieStyles.container}>
            <Svg width={size} height={size}>
                <G>
                    {slices}
                    {/* Внутренний круг (donut) */}
                    <Circle cx={center} cy={center} r={radius * 0.4} fill={BrandColors.dark} />
                    <SvgText
                        x={center}
                        y={center - 6}
                        fill="white"
                        fontSize={20}
                        fontWeight="800"
                        textAnchor="middle"
                        alignmentBaseline="middle"
                    >
                        {total}
                    </SvgText>
                    <SvgText
                        x={center}
                        y={center + 14}
                        fill={BrandColors.grayLight}
                        fontSize={10}
                        fontWeight="500"
                        textAnchor="middle"
                        alignmentBaseline="middle"
                    >
                        опросов
                    </SvgText>
                </G>
            </Svg>

            {/* Легенда */}
            <View style={pieStyles.legend}>
                {data.map((item, idx) => (
                    <View key={idx} style={pieStyles.legendItem}>
                        <View style={[pieStyles.legendDot, { backgroundColor: item.color }]} />
                        <Text style={pieStyles.legendLabel}>{item.name}</Text>
                        <Text style={pieStyles.legendCount}>{item.count}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

// Бар-чарт активности за неделю
function ActivityChart({ data }: { data: ActivityItem[] }) {
    const maxCount = Math.max(...data.map(d => d.count), 1);
    const DAY_NAMES = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

    return (
        <View style={barStyles.container}>
            {data.map((item, idx) => {
                const dayOfWeek = new Date(item.date).getDay();
                const height = Math.max((item.count / maxCount) * 80, 4);

                return (
                    <View key={idx} style={barStyles.barColumn}>
                        <Text style={barStyles.barValue}>{item.count > 0 ? item.count : ''}</Text>
                        <View style={barStyles.barWrapper}>
                            <View
                                style={[
                                    barStyles.bar,
                                    {
                                        height,
                                        backgroundColor: item.count > 0
                                            ? BrandColors.primary
                                            : 'rgba(255,255,255,0.1)',
                                    },
                                ]}
                            />
                        </View>
                        <Text style={barStyles.barLabel}>{DAY_NAMES[dayOfWeek]}</Text>
                    </View>
                );
            })}
        </View>
    );
}

export default function ProfileAnalytics({
    categoryBreakdown,
    weeklyActivity,
    bestPoll,
    totalVotesGiven,
    totalVotesReceived,
    totalPolls,
}: ProfileAnalyticsProps) {
    // Подготовка данных для pie chart
    const pieData = categoryBreakdown
        .filter(c => c.count > 0)
        .sort((a, b) => b.count - a.count)
        .map((item, idx) => ({
            name: CATEGORY_LABELS[item.category] || item.category,
            count: item.count,
            color: PIE_COLORS[idx % PIE_COLORS.length],
        }));

    const totalWeekVotes = weeklyActivity.reduce((sum, d) => sum + d.count, 0);

    // Engagement rate — % голосов полученных от созданных
    const engagementRate = totalPolls > 0
        ? Math.round((totalVotesReceived / totalPolls) * 10) / 10
        : 0;

    return (
        <View style={styles.container}>
            {/* Заголовок */}
            <View style={styles.sectionHeader}>
                <Ionicons name="analytics" size={20} color={BrandColors.primary} />
                <Text style={styles.sectionTitle}>Аналитика</Text>
            </View>

            {/* Metric Cards */}
            <View style={styles.metricsRow}>
                <GlassView style={styles.metricCard}>
                    <Ionicons name="trending-up" size={20} color="#10B981" />
                    <Text style={styles.metricValue}>{totalWeekVotes}</Text>
                    <Text style={styles.metricLabel}>Голосов за неделю</Text>
                </GlassView>
                <GlassView style={styles.metricCard}>
                    <Ionicons name="pulse" size={20} color="#F59E0B" />
                    <Text style={styles.metricValue}>{engagementRate}</Text>
                    <Text style={styles.metricLabel}>Среднее голосов / опрос</Text>
                </GlassView>
            </View>

            {/* Activity Chart */}
            {weeklyActivity.length > 0 && (
                <GlassView style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Активность за неделю</Text>
                    <ActivityChart data={weeklyActivity} />
                </GlassView>
            )}

            {/* Pie Chart — категории */}
            {pieData.length > 0 && (
                <GlassView style={styles.chartCard}>
                    <Text style={styles.chartTitle}>Опросы по категориям</Text>
                    <PieChart data={pieData} />
                </GlassView>
            )}

            {/* Best Poll */}
            {bestPoll && bestPoll.votes > 0 && (
                <GlassView style={styles.bestPollCard}>
                    <Ionicons name="star" size={20} color="#F59E0B" />
                    <View style={styles.bestPollInfo}>
                        <Text style={styles.bestPollLabel}>Лучший опрос</Text>
                        <Text style={styles.bestPollTitle} numberOfLines={1}>{bestPoll.title}</Text>
                    </View>
                    <View style={styles.bestPollVotes}>
                        <Text style={styles.bestPollVotesCount}>{bestPoll.votes}</Text>
                        <Text style={styles.bestPollVotesLabel}>голосов</Text>
                    </View>
                </GlassView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 12,
        marginTop: 8,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: BrandColors.white,
    },
    metricsRow: {
        flexDirection: 'row',
        gap: 10,
    },
    metricCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
        gap: 6,
        borderRadius: 14,
    },
    metricValue: {
        fontSize: 24,
        fontWeight: '800',
        color: BrandColors.white,
    },
    metricLabel: {
        fontSize: 11,
        color: BrandColors.grayLight,
        textAlign: 'center',
    },
    chartCard: {
        borderRadius: 16,
        padding: 16,
    },
    chartTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: BrandColors.white,
        marginBottom: 12,
    },
    bestPollCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        borderRadius: 14,
        gap: 12,
    },
    bestPollInfo: {
        flex: 1,
    },
    bestPollLabel: {
        fontSize: 11,
        color: BrandColors.grayLight,
        marginBottom: 2,
    },
    bestPollTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: BrandColors.white,
    },
    bestPollVotes: {
        alignItems: 'center',
    },
    bestPollVotesCount: {
        fontSize: 20,
        fontWeight: '800',
        color: BrandColors.primary,
    },
    bestPollVotesLabel: {
        fontSize: 10,
        color: BrandColors.grayLight,
    },
});

const pieStyles = StyleSheet.create({
    container: {
        alignItems: 'center',
        gap: 16,
    },
    legend: {
        width: '100%',
        gap: 6,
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
    legendLabel: {
        flex: 1,
        fontSize: 13,
        color: BrandColors.grayLight,
    },
    legendCount: {
        fontSize: 13,
        fontWeight: '600',
        color: BrandColors.white,
    },
});

const barStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: 120,
        paddingTop: 20,
    },
    barColumn: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    barValue: {
        fontSize: 11,
        fontWeight: '600',
        color: BrandColors.primary,
        height: 16,
    },
    barWrapper: {
        height: 80,
        justifyContent: 'flex-end',
    },
    bar: {
        width: 24,
        borderRadius: 6,
        minHeight: 4,
    },
    barLabel: {
        fontSize: 11,
        color: BrandColors.grayLight,
        fontWeight: '500',
    },
});
