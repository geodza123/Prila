import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';

interface PollResultsProps {
  options: PollOption[];
  totalVotes: number;
  selectedOptionId: string | undefined;
}

function getVotesWord(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'голосов';
  if (lastDigit === 1) return 'голос';
  if (lastDigit >= 2 && lastDigit <= 4) return 'голоса';
  return 'голосов';
}

export default function PollResults({ options, totalVotes, selectedOptionId }: PollResultsProps) {
  const getVotePercentage = (option: PollOption) => {
    if (totalVotes === 0) return 0;
    return Math.round((option.voteCount / totalVotes) * 100);
  };

  return (
    <View style={styles.container}>
      {options.map((option) => {
        const percentage = getVotePercentage(option);
        const isSelected = selectedOptionId === option.id;

        return (
          <View key={option.id} style={styles.resultContainer}>
            {option.imageUrl && (
              <Image source={{ uri: option.imageUrl }} style={styles.optionImage} resizeMode="cover" />
            )}
            <View style={styles.resultContent}>
              <View style={styles.resultHeader}>
                <View style={styles.optionTextContainer}>
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {option.text}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                  )}
                </View>
                <Text style={styles.percentageText}>{percentage}%</Text>
              </View>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${percentage}%` },
                    isSelected && styles.selectedProgressBar,
                  ]}
                />
              </View>
              <Text style={styles.voteCountText}>
                {option.voteCount} {getVotesWord(option.voteCount)}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  resultContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  optionImage: {
    width: '100%',
    height: 100,
  },
  resultContent: {
    padding: 14,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    color: BrandColors.white,
    flex: 1,
  },
  selectedOptionText: {
    color: BrandColors.primary,
  },
  percentageText: {
    fontSize: 18,
    fontWeight: '700',
    color: BrandColors.white,
    marginLeft: 12,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 3,
  },
  selectedProgressBar: {
    backgroundColor: BrandColors.primary,
  },
  voteCountText: {
    fontSize: 12,
    color: BrandColors.grayLight,
  },
});
