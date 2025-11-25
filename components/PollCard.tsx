import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  Share,
  Alert,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';
import { Poll, PollOption } from '@/lib/apiTypes';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => void;
  onFavorite: (pollId: string) => void;
  isVoting?: boolean;
}

export default function PollCard({ poll, onVote, onFavorite, isVoting }: PollCardProps) {
  const [showResults, setShowResults] = useState(poll.hasVoted || false);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(poll.votedOptionId || undefined);
  const [isFavorite, setIsFavorite] = useState(poll.isFavorite || false);
  const [localTotalVotes, setLocalTotalVotes] = useState(poll.totalVotes);
  const [localOptions, setLocalOptions] = useState(poll.options);

  // Sync with poll data changes
  useEffect(() => {
    setShowResults(poll.hasVoted || false);
    setSelectedOption(poll.votedOptionId || undefined);
    setIsFavorite(poll.isFavorite || false);
    setLocalTotalVotes(poll.totalVotes);
    setLocalOptions(poll.options);
  }, [poll]);

  const handleVote = (optionId: string) => {
    if (poll.hasVoted || isVoting) return;

    // Optimistic update
    setSelectedOption(optionId);
    setShowResults(true);
    setLocalTotalVotes(prev => prev + 1);
    setLocalOptions(prev =>
      prev.map(opt =>
        opt.id === optionId
          ? { ...opt, voteCount: opt.voteCount + 1 }
          : opt
      )
    );

    onVote(poll.id, optionId);
  };

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    onFavorite(poll.id);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Посмотри этот опрос в PhotoVote: ${poll.title}`,
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const handleReport = () => {
    Alert.alert(
      'Меню',
      'Выберите действие',
      [
        {
          text: 'Пожаловаться',
          style: 'destructive',
          onPress: () => {
            Alert.alert('Спасибо', 'Ваша жалоба отправлена на модерацию');
          },
        },
        {
          text: 'Не интересует',
          onPress: () => {
            Alert.alert('Понятно', 'Мы покажем меньше таких опросов');
          },
        },
        { text: 'Отмена', style: 'cancel' },
      ]
    );
  };

  const getVotePercentage = (option: PollOption) => {
    if (localTotalVotes === 0) return 0;
    return Math.round((option.voteCount / localTotalVotes) * 100);
  };

  // Get background image - use poll image or first option image
  const backgroundImage = poll.imageUrl || poll.options[0]?.imageUrl || null;

  return (
    <View style={styles.container}>
      {backgroundImage ? (
        <ImageBackground
          source={{ uri: backgroundImage }}
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.85)']}
            style={styles.gradient}
          >
            {renderContent()}
          </LinearGradient>
        </ImageBackground>
      ) : (
        <View style={[styles.backgroundImage, styles.noImageBackground]}>
          <View style={styles.gradient}>
            {renderContent()}
          </View>
        </View>
      )}
    </View>
  );

  function renderContent() {
    return (
      <>
        {/* Category Badge */}
        <View style={styles.categoryContainer}>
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
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{poll.title}</Text>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {showResults ? (
            // Results View
            localOptions.map((option) => {
              const percentage = getVotePercentage(option);
              const isSelected = selectedOption === option.id;

              return (
                <View key={option.id} style={styles.resultContainer}>
                  {/* Option Image (if exists) */}
                  {option.imageUrl && (
                    <Image
                      source={{ uri: option.imageUrl }}
                      style={styles.optionImage}
                      resizeMode="cover"
                    />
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
            })
          ) : (
            // Voting Buttons with images
            localOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.voteButton}
                onPress={() => handleVote(option.id)}
                activeOpacity={0.8}
                disabled={isVoting}
              >
                {option.imageUrl && (
                  <Image
                    source={{ uri: option.imageUrl }}
                    style={styles.voteOptionImage}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.voteButtonContent}>
                  <Text style={styles.voteButtonText}>{option.text}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* XP Hint */}
        {!showResults && (
          <View style={styles.xpHint}>
            <Ionicons name="star" size={14} color={BrandColors.primary} />
            <Text style={styles.xpHintText}>+10 XP за голосование</Text>
          </View>
        )}

        {/* Creator Info */}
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
              {poll.creator.username || 'Пользователь'}
            </Text>
          </View>
        )}

        {/* Side Panel */}
        <View style={styles.sidePanel}>
          {/* Favorite Button */}
          <TouchableOpacity
            style={styles.sidePanelButton}
            onPress={handleFavorite}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={28}
                color={isFavorite ? '#FF3B30' : BrandColors.white}
              />
            </View>
            <Text style={styles.sidePanelText}>{poll.favoritesCount}</Text>
          </TouchableOpacity>

          {/* Share Button */}
          <TouchableOpacity
            style={styles.sidePanelButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <Ionicons name="share-outline" size={28} color={BrandColors.white} />
            </View>
          </TouchableOpacity>

          {/* Menu Button */}
          <TouchableOpacity
            style={styles.sidePanelButton}
            onPress={handleReport}
            activeOpacity={0.7}
          >
            <View style={styles.iconContainer}>
              <Ionicons name="ellipsis-horizontal" size={28} color={BrandColors.white} />
            </View>
          </TouchableOpacity>
        </View>
      </>
    );
  }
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
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  noImageBackground: {
    backgroundColor: BrandColors.dark,
  },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingTop: 100,
    paddingBottom: 120,
    paddingHorizontal: 20,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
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
  titleContainer: {
    marginBottom: 24,
    paddingRight: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'left',
    lineHeight: 36,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 16,
  },
  voteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  voteOptionImage: {
    width: '100%',
    height: 120,
  },
  voteButtonContent: {
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  voteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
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
  xpHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 16,
  },
  xpHintText: {
    fontSize: 13,
    color: BrandColors.grayLight,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.white,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  sidePanel: {
    position: 'absolute',
    right: 12,
    bottom: 180,
    gap: 20,
  },
  sidePanelButton: {
    alignItems: 'center',
    gap: 4,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidePanelText: {
    fontSize: 12,
    color: BrandColors.white,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
