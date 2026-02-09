import { PollScaleInput, PollScaleResults } from '@/components/polls';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useAddFavorite, usePoll, useRemoveFavorite, useVote } from '@/hooks/usePolls';
import { PollOption } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PollDetailScreen() {
  const { id, returnTo, userId } = useLocalSearchParams<{ id: string; returnTo?: string; userId?: string }>();
  const router = useRouter();
  const { refreshUser, user } = useAuth();

  const { data: poll, isLoading, isError, error, refetch } = usePoll(id || '');
  const voteMutation = useVote();
  const addFavoriteMutation = useAddFavorite();
  const removeFavoriteMutation = useRemoveFavorite();
  const [sliderValue, setSliderValue] = useState(50);

  // Check if this is the user's own poll
  const isOwnPoll = !!(user && poll && poll.creatorId === user.id);

  // Check if poll is a scale type (same logic as PollCard)
  const isScaleType = (): boolean => {
    if (!poll || poll.options.length < 5) return false;
    return poll.options.every((opt) => /^\d+$/.test(opt.text.trim()));
  };

  const isLargeScale = (): boolean => {
    return !!poll && poll.options.length > 10;
  };

  const handleBack = () => {
    // Handle navigation based on returnTo parameter
    if (returnTo) {
      switch (returnTo) {
        case 'favorites':
          router.replace('/(tabs)/favorites' as any);
          break;
        case 'my-polls':
          router.replace('/(tabs)/my-polls' as any);
          break;
        case 'voting-history':
          router.replace('/voting-history');
          break;
        case 'user-profile':
          if (userId) {
            router.replace(`/user/${userId}` as any);
          } else {
            router.back();
          }
          break;
        default:
          router.back();
      }
    } else {
      router.back();
    }
  };

  const handleVote = useCallback((optionId: string) => {
    if (!poll || poll.hasVoted || isOwnPoll) return;

    voteMutation.mutate(
      { pollId: poll.id, optionId },
      {
        onSuccess: () => {
          refreshUser();
          refetch();
        },
        onError: (error) => {
          Alert.alert('Ошибка', error.message || 'Не удалось проголосовать');
        },
      }
    );
  }, [poll, voteMutation, refreshUser, refetch, isOwnPoll]);

  const handleSliderVote = useCallback(() => {
    if (!poll || poll.hasVoted || voteMutation.isPending || isOwnPoll) return;

    const roundedValue = Math.round(sliderValue);
    let targetOption = poll.options.find((opt) => parseInt(opt.text.trim(), 10) === roundedValue);

    if (!targetOption && poll.options.length > 0) {
      let closestOption = poll.options[0];
      let closestDiff = Math.abs(parseInt(poll.options[0].text.trim(), 10) - roundedValue);

      poll.options.forEach((opt) => {
        const optValue = parseInt(opt.text.trim(), 10);
        if (!isNaN(optValue)) {
          const diff = Math.abs(optValue - roundedValue);
          if (diff < closestDiff) {
            closestDiff = diff;
            closestOption = opt;
          }
        }
      });
      targetOption = closestOption;
    }

    if (targetOption) {
      handleVote(targetOption.id);
    }
  }, [poll, sliderValue, voteMutation.isPending, handleVote]);

  const handleFavorite = useCallback(() => {
    if (!poll) return;

    if (poll.isFavorite) {
      removeFavoriteMutation.mutate(poll.id, {
        onSuccess: () => refetch(),
      });
    } else {
      addFavoriteMutation.mutate(poll.id, {
        onSuccess: () => refetch(),
      });
    }
  }, [poll, addFavoriteMutation, removeFavoriteMutation, refetch]);

  const handleShare = async () => {
    if (!poll) return;

    try {
      await Share.share({
        message: `Посмотри этот опрос в PhotoVote: ${poll.title}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const getVotePercentage = (option: PollOption) => {
    if (!poll || poll.totalVotes === 0) return 0;
    return Math.round((option.voteCount / poll.totalVotes) * 100);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Загрузка...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isError || !poll) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={BrandColors.gray} />
          <Text style={styles.errorText}>Опрос не найден</Text>
          <Text style={styles.errorSubtext}>
            {error instanceof Error ? error.message : 'Попробуйте позже'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Попробовать снова</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Опрос</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleFavorite} style={styles.headerButton}>
            <Ionicons
              name={poll.isFavorite ? 'heart' : 'heart-outline'}
              size={24}
              color={poll.isFavorite ? '#FF3B30' : BrandColors.white}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
            <Ionicons name="share-outline" size={24} color={BrandColors.white} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Poll Image */}
        {poll.imageUrl && (
          <Image source={{ uri: poll.imageUrl }} style={styles.pollImage} resizeMode="cover" />
        )}

        {/* Poll Info */}
        <View style={styles.pollInfo}>
          {/* Category & Official Badge */}
          <View style={styles.badges}>
            {poll.isOfficial && (
              <View style={styles.officialBadge}>
                <Ionicons name="checkmark-circle" size={14} color={BrandColors.primary} />
                <Text style={styles.officialText}>Официально</Text>
              </View>
            )}
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{poll.category}</Text>
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>{poll.title}</Text>

          {/* Creator */}
          {poll.creator && (
            <View style={styles.creatorContainer}>
              <View style={styles.creatorAvatar}>
                {poll.creator.avatar ? (
                  <Image source={{ uri: poll.creator.avatar }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>
                    {(poll.creator.username || 'U')[0].toUpperCase()}
                  </Text>
                )}
              </View>
              <Text style={styles.creatorName}>
                {poll.creator.username || poll.creator.email?.split('@')[0] || 'Автор'}
              </Text>
            </View>
          )}

          {/* Stats */}
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Ionicons name="people-outline" size={18} color={BrandColors.grayLight} />
              <Text style={styles.statText}>{poll.totalVotes} голосов</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="heart-outline" size={18} color={BrandColors.grayLight} />
              <Text style={styles.statText}>{poll.favoritesCount} в избранном</Text>
            </View>
          </View>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          <Text style={styles.optionsTitle}>
            {(poll.hasVoted || isOwnPoll) ? 'Результаты' : 'Варианты ответа'}
          </Text>

          {isScaleType() ? (
            // Scale-type poll (1-10 or 1-100)
            (poll.hasVoted || isOwnPoll) ? (
              <PollScaleResults
                options={poll.options}
                totalVotes={poll.totalVotes}
                selectedOptionId={poll.votedOptionId ?? undefined}
                isLargeScale={isLargeScale()}
              />
            ) : (
              <PollScaleInput
                options={poll.options}
                sliderValue={sliderValue}
                isVoting={voteMutation.isPending}
                isLargeScale={isLargeScale()}
                onSliderChange={setSliderValue}
                onVote={handleVote}
                onSliderVote={handleSliderVote}
              />
            )
          ) : (
            // Regular poll - show individual option cards
            poll.options.map((option) => {
              const percentage = getVotePercentage(option);
              const isSelected = poll.votedOptionId === option.id;

              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    (poll.hasVoted || isOwnPoll) && isSelected && styles.optionCardSelected,
                  ]}
                  onPress={() => handleVote(option.id)}
                  disabled={poll.hasVoted || isOwnPoll || voteMutation.isPending}
                  activeOpacity={(poll.hasVoted || isOwnPoll) ? 1 : 0.7}
                >
                  {/* Option Image */}
                  {option.imageUrl && (
                    <Image
                      source={{ uri: option.imageUrl }}
                      style={styles.optionImage}
                      resizeMode="cover"
                    />
                  )}

                  <View style={styles.optionContent}>
                    <View style={styles.optionHeader}>
                      <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                        {option.text}
                      </Text>
                      {isSelected && (
                        <Ionicons name="checkmark-circle" size={20} color={BrandColors.primary} />
                      )}
                    </View>

                    {(poll.hasVoted || isOwnPoll) && (
                      <>
                        <View style={styles.progressBarBg}>
                          <View
                            style={[
                              styles.progressBar,
                              { width: `${percentage}%` },
                              isSelected && styles.progressBarSelected,
                            ]}
                          />
                        </View>
                        <View style={styles.optionStats}>
                          <Text style={styles.percentageText}>{percentage}%</Text>
                          <Text style={styles.voteCountText}>
                            {option.voteCount} {getVotesWord(option.voteCount)}
                          </Text>
                        </View>
                      </>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* XP Hint / Own Poll Hint */}
        {isOwnPoll ? (
          <View style={styles.xpHint}>
            <Ionicons name="person" size={16} color={BrandColors.grayLight} />
            <Text style={[styles.xpHintText, { color: BrandColors.grayLight }]}>Это ваш опрос</Text>
          </View>
        ) : !poll.hasVoted ? (
          <View style={styles.xpHint}>
            <Ionicons name="star" size={16} color={BrandColors.primary} />
            <Text style={styles.xpHintText}>Получите +10 XP за голосование</Text>
          </View>
        ) : null}

        {/* Bottom spacing */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

function getVotesWord(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;

  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return 'голосов';
  }
  if (lastDigit === 1) {
    return 'голос';
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return 'голоса';
  }
  return 'голосов';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: BrandColors.grayLight,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    backgroundColor: BrandColors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  content: {
    flex: 1,
  },
  pollImage: {
    width: '100%',
    height: 250,
  },
  pollInfo: {
    padding: 20,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderWidth: 1,
    borderColor: BrandColors.primary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  officialText: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  categoryBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.white,
    textTransform: 'capitalize',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: BrandColors.white,
    lineHeight: 32,
    marginBottom: 16,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  creatorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
  creatorName: {
    fontSize: 15,
    fontWeight: '600',
    color: BrandColors.white,
  },
  stats: {
    flexDirection: 'row',
    gap: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statText: {
    fontSize: 14,
    color: BrandColors.grayLight,
  },
  optionsContainer: {
    paddingHorizontal: 20,
  },
  optionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 16,
  },
  optionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 12,
    overflow: 'hidden',
  },
  optionCardSelected: {
    borderColor: BrandColors.primary,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  optionImage: {
    width: '100%',
    height: 150,
  },
  optionContent: {
    padding: 16,
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    flex: 1,
  },
  optionTextSelected: {
    color: BrandColors.primary,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 3,
  },
  progressBarSelected: {
    backgroundColor: BrandColors.primary,
  },
  optionStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
  voteCountText: {
    fontSize: 13,
    color: BrandColors.grayLight,
  },
  xpHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: 12,
  },
  xpHintText: {
    fontSize: 14,
    color: BrandColors.primary,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 40,
  },
});
