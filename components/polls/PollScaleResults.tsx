import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';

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

  const getMostPopularVotes = () => {
    // Find the maximum vote count
    if (options.length === 0) return [];

    const maxVoteCount = Math.max(...options.map(opt => opt.voteCount));

    // If no votes yet, return empty array
    if (maxVoteCount === 0) return [];

    // Get all options with the maximum vote count
    const mostVotedOptions = options
      .filter(opt => opt.voteCount === maxVoteCount)
      .map(opt => parseInt(opt.text.trim(), 10))
      .sort((a, b) => a - b); // Sort numerically

    return mostVotedOptions;
  };

  const range = getScaleRange();
  const mostPopularValues = getMostPopularVotes();
  const displayValue = mostPopularValues.length > 0
    ? mostPopularValues.join(', ')
    : '-';

  if (isLargeScale) {
    // Large scale results - show average and user's vote
    return (
      <View style={styles.sliderResultsContainer}>
        <View style={styles.sliderResultRow}>
          <View style={styles.sliderResultItem}>
            <Text style={styles.sliderResultLabel}>Популярное</Text>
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
            {mostPopularValues.map((value, index) => (
              <View
                key={index}
                style={[
                  styles.sliderResultBarAverage,
                  { left: `${((value - range.min) / (range.max - range.min)) * 100}%` },
                ]}
              />
            ))}
          </View>
          <View style={styles.sliderResultBarLabels}>
            <Text style={styles.sliderMinMax}>{range.min}</Text>
            <Text style={styles.sliderMinMax}>{range.max}</Text>
          </View>
        </View>
        <Text style={styles.totalVotesText}>
          Всего: {totalVotes} {getVotesWord(totalVotes)}
        </Text>
      </View>
    );
  }

  // Small scale results - show grid
  return (
    <View style={styles.scaleResultsContainer}>
      <View style={styles.scaleResultsGrid}>
        {options.map((option) => {
          const percentage = getVotePercentage(option);
          const isSelected = selectedOptionId === option.id;
          return (
            <View
              key={option.id}
              style={[styles.scaleResultItem, isSelected && styles.scaleResultItemSelected]}
            >
              <Text style={[styles.scaleResultNumber, isSelected && styles.scaleResultNumberSelected]}>
                {option.text}
              </Text>
              <Text style={styles.scaleResultPercent}>{percentage}%</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.totalVotesText}>
        Всего: {totalVotes} {getVotesWord(totalVotes)}
      </Text>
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
    fontSize: 28,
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
    fontSize: 14,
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
    fontSize: 11,
    fontWeight: '600',
    color: BrandColors.grayLight,
  },
  totalVotesText: {
    fontSize: 13,
    color: BrandColors.grayLight,
    textAlign: 'center',
  },
});
