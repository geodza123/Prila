import GlassView from '@/components/ui/GlassView';
import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface PollResultsProps {
  options: PollOption[];
  totalVotes: number;
  selectedOptionId: string | undefined;
  correctOptionId?: string | null;
}

function getVotesWord(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) return 'голосов';
  if (lastDigit === 1) return 'голос';
  if (lastDigit >= 2 && lastDigit <= 4) return 'голоса';
  return 'голосов';
}

export default function PollResults({ options, totalVotes, selectedOptionId, correctOptionId }: PollResultsProps) {
  const getVotePercentage = (option: PollOption) => {
    if (totalVotes === 0) return 0;
    return Math.round((option.voteCount / totalVotes) * 100);
  };

  // Check if this is a large poll with many options
  const isLargePoll = options.length > 6;

  // For large polls, show only simplified summary
  if (isLargePoll) {
    // Sort options by vote count to find top 3
    const sortedOptions = [...options].sort((a, b) => b.voteCount - a.voteCount);
    const topOptions = sortedOptions.slice(0, 3);
    const selectedOption = selectedOptionId ? options.find((o) => o.id === selectedOptionId) : null;

    return (
      <View style={styles.container}>
        {/* Top 3 Results */}
        {topOptions.map((option, index) => {
          const percentage = getVotePercentage(option);
          const isSelected = selectedOptionId === option.id;
          const isWinner = index === 0;

          return (
            <GlassView style={[styles.resultContainer, correctOptionId === option.id && styles.correctBorder]}>
              <View style={styles.resultContent}>
                <View style={styles.resultHeader}>
                  <View style={styles.optionTextContainer}>
                    {isWinner && (
                      <View style={styles.winnerBadge}>
                        <Text style={styles.winnerBadgeText}>Победитель</Text>
                      </View>
                    )}
                    <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                      {option.text}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                    )}
                    {correctOptionId === option.id && (
                      <Ionicons name="checkmark-circle" size={18} color="#34C759" />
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
                      correctOptionId === option.id && styles.correctProgressBar,
                    ]}
                  />
                </View>
                <Text style={styles.voteCountText}>
                  {option.voteCount} {getVotesWord(option.voteCount)}
                </Text>
              </View>
            </GlassView>
          );
        })}

        {/* Summary for your vote if not in top 3 */}
        {selectedOption && !topOptions.find((o) => o.id === selectedOptionId) && (
          <View style={styles.yourVoteSummary}>
            <Text style={styles.yourVoteLabel}>Ваш голос:</Text>
            <Text style={styles.yourVoteText}>{selectedOption.text}</Text>
            <Text style={styles.yourVotePercent}>
              {getVotePercentage(selectedOption)}% ({selectedOption.voteCount} {getVotesWord(selectedOption.voteCount)})
            </Text>
          </View>
        )}

        {/* Total votes summary */}
        <Text style={styles.totalVotesSummary}>
          Всего {options.length} вариантов, {totalVotes} {getVotesWord(totalVotes)}
        </Text>
      </View>
    );
  }

  // Regular view for small polls
  return (
    <View style={styles.container}>
      {options.map((option) => {
        const percentage = getVotePercentage(option);
        const isSelected = selectedOptionId === option.id;

        return (
          <View key={option.id} style={[styles.resultContainer, correctOptionId === option.id && styles.correctBorder]}>
            <View style={styles.resultContent}>
              <View style={styles.resultHeader}>
                <View style={styles.optionTextContainer}>
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {option.text}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={BrandColors.primary} />
                  )}
                  {correctOptionId === option.id && (
                    <Ionicons name="checkmark-circle" size={18} color="#34C759" />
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
                    correctOptionId === option.id && styles.correctProgressBar,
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
    backgroundColor: BrandColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
    overflow: 'hidden',
  },
  correctBorder: {
    borderColor: BrandColors.success,
    borderWidth: 1.5,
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
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    marginLeft: 12,
    letterSpacing: -0.5,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: BrandColors.surfaceHover,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    backgroundColor: BrandColors.textSecondary,
    borderRadius: 3,
  },
  selectedProgressBar: {
    backgroundColor: BrandColors.primary,
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 3,
  },
  correctProgressBar: {
    backgroundColor: BrandColors.success,
  },
  voteCountText: {
    fontSize: 12,
    color: BrandColors.grayLight,
  },
  winnerBadge: {
    backgroundColor: BrandColors.glow,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 4,
    alignSelf: 'flex-start',
  },
  winnerBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  yourVoteSummary: {
    backgroundColor: BrandColors.glow,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BrandColors.primary,
    padding: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  yourVoteLabel: {
    fontSize: 12,
    color: BrandColors.grayLight,
    marginBottom: 4,
  },
  yourVoteText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.primary,
    marginBottom: 2,
  },
  yourVotePercent: {
    fontSize: 12,
    color: BrandColors.grayLight,
  },
  totalVotesSummary: {
    fontSize: 12,
    color: BrandColors.grayLight,
    textAlign: 'center',
    marginTop: 12,
  },
});
