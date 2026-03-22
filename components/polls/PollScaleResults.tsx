import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import VoteDistributionModal from './VoteDistributionModal';

interface PollScaleResultsProps {
  options: PollOption[];
  totalVotes: number;
  selectedOptionId: string | undefined;
  isLargeScale: boolean;
}

function getVotesWord(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'голосов';
  if (lastDigit === 1) return 'голос';
  if (lastDigit >= 2 && lastDigit <= 4) return 'голоса';
  return 'голосов';
}

export default function PollScaleResults({
  options,
  totalVotes,
  selectedOptionId,
  isLargeScale,
}: PollScaleResultsProps) {
  const [showDistribution, setShowDistribution] = useState(false);

  const getVotePercentage = (option: PollOption) => {
    if (totalVotes === 0) return 0;
    return Math.round((option.voteCount / totalVotes) * 100);
  };

  const getScaleRange = () => {
    const values = options.map((opt) => parseInt(opt.text.trim(), 10));
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  };

  const getAverageVote = (): number | null => {
    if (options.length === 0) return null;

    // Считаем реальный total из суммы voteCount опций
    const actualTotal = options.reduce((s, opt) => s + (opt.voteCount || 0), 0);
    if (actualTotal === 0) return null;

    let sum = 0;
    options.forEach(opt => {
      const value = parseInt(opt.text.trim(), 10);
      sum += value * opt.voteCount;
    });

    return Math.round((sum / actualTotal) * 10) / 10;
  };

  const range = getScaleRange();
  const averageValue = getAverageVote();
  const displayValue = averageValue !== null ? averageValue.toString() : '-';

  if (isLargeScale) {
    // Large scale results - show average and user's vote
    const averagePosition = averageValue !== null
      ? ((averageValue - range.min) / (range.max - range.min)) * 100
      : 50;

    return (
      <View style={styles.sliderResultsContainer}>
        <View style={styles.sliderResultRow}>
          <View style={styles.sliderResultItem}>
            <Text style={styles.sliderResultLabel}>Среднее</Text>
            <Text style={styles.sliderResultValue}>{displayValue}</Text>
          </View>
          <View style={styles.sliderResultDivider} />
          <View style={styles.sliderResultItem}>
            <Text style={styles.sliderResultLabel}>Ваш голос</Text>
            <Text style={[styles.sliderResultValue, styles.sliderResultValueHighlight]}>
              {options.find((o) => o.id === selectedOptionId)?.text || '-'}
            </Text>
          </View>
        </View>
        <View style={styles.sliderResultBar}>
          <View style={styles.sliderResultBarTrack}>
            {averageValue !== null && (
              <View
                style={[
                  styles.sliderResultBarAverage,
                  { left: `${averagePosition}%` },
                ]}
              />
            )}
          </View>
          <View style={styles.sliderResultBarLabels}>
            <Text style={styles.sliderMinMax}>{range.min}</Text>
            <Text style={styles.sliderMinMax}>{range.max}</Text>
          </View>
        </View>

        {/* Distribution button */}
        <Pressable
          style={({ pressed }) => [
            styles.distributionButton,
            pressed && styles.distributionButtonPressed,
          ]}
          onPress={() => setShowDistribution(true)}
        >
          <Ionicons name="bar-chart-outline" size={18} color={BrandColors.primary} />
          <Text style={styles.distributionButtonText}>Показать распределение</Text>
        </Pressable>

        <Text style={styles.totalVotesText}>
          Всего: {totalVotes} {getVotesWord(totalVotes)}
        </Text>

        {/* Distribution Modal */}
        <VoteDistributionModal
          visible={showDistribution}
          onClose={() => setShowDistribution(false)}
          options={options}
          totalVotes={totalVotes}
          averageValue={averageValue}
          selectedOptionId={selectedOptionId}
          isLargeScale={isLargeScale}
        />
      </View>
    );
  }

  // Small scale results - show summary with chart button
  return (
    <View style={styles.scaleResultsContainer}>
      {/* Summary stats */}
      <View style={styles.smallScaleSummary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{averageValue?.toFixed(1) || '-'}</Text>
          <Text style={styles.summaryLabel}>Средняя</Text>
        </View>
        {selectedOptionId && (
          <>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, styles.summaryValueUser]}>
                {options.find((o) => o.id === selectedOptionId)?.text || '-'}
              </Text>
              <Text style={styles.summaryLabel}>Ваш голос</Text>
            </View>
          </>
        )}
      </View>

      {/* Distribution button */}
      <Pressable
        style={({ pressed }) => [
          styles.distributionButton,
          pressed && styles.distributionButtonPressed,
        ]}
        onPress={() => setShowDistribution(true)}
      >
        <Ionicons name="bar-chart-outline" size={18} color={BrandColors.primary} />
        <Text style={styles.distributionButtonText}>Показать диаграмму</Text>
      </Pressable>

      <Text style={styles.totalVotesText}>
        Всего: {totalVotes} {getVotesWord(totalVotes)}
      </Text>

      {/* Distribution Modal */}
      <VoteDistributionModal
        visible={showDistribution}
        onClose={() => setShowDistribution(false)}
        options={options}
        totalVotes={totalVotes}
        averageValue={averageValue}
        selectedOptionId={selectedOptionId}
        isLargeScale={isLargeScale}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Large scale results
  sliderResultsContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  sliderResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sliderResultItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  sliderResultLabel: {
    fontSize: 13,
    color: BrandColors.grayLight,
    marginBottom: 4,
  },
  sliderResultValue: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'center',
  },
  sliderResultValueHighlight: {
    color: BrandColors.primary,
  },
  sliderResultDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  sliderResultBar: {
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sliderResultBarTrack: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    position: 'relative',
    marginBottom: 8,
  },
  sliderResultBarAverage: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: BrandColors.primary,
    top: -4,
    marginLeft: -8,
  },
  sliderResultBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderMinMax: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.grayLight,
    minWidth: 30,
    textAlign: 'center',
  },
  // Small scale results
  scaleResultsContainer: {
    alignItems: 'center',
  },
  scaleResultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scaleResultItem: {
    width: 52,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
  },
  scaleResultItemSelected: {
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
    borderColor: BrandColors.primary,
    borderWidth: 2,
  },
  scaleResultNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 2,
  },
  scaleResultNumberSelected: {
    color: BrandColors.primary,
  },
  scaleResultPercent: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.grayLight,
  },
  totalVotesText: {
    fontSize: 13,
    color: BrandColors.grayLight,
    textAlign: 'center',
  },
  // Distribution button styles
  distributionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.4)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  distributionButtonPressed: {
    backgroundColor: 'rgba(139, 92, 246, 0.25)',
    transform: [{ scale: 0.98 }],
  },
  distributionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  // Small scale summary styles
  smallScaleSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  summaryItem: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  summaryValue: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  summaryValueUser: {
    color: '#10B981',
  },
  summaryLabel: {
    fontSize: 13,
    color: BrandColors.grayLight,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
});
