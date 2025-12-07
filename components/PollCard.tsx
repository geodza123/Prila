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
  Modal,
  Pressable,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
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
  const [showMenu, setShowMenu] = useState(false);
  const [sliderValue, setSliderValue] = useState(50); // For large scale polls

  // Sync with poll data changes
  useEffect(() => {
    setShowResults(poll.hasVoted || false);
    setSelectedOption(poll.votedOptionId || undefined);
    setIsFavorite(poll.isFavorite || false);
    setLocalTotalVotes(poll.totalVotes);
    setLocalOptions(poll.options);
  }, [poll]);

  // Initialize slider value to middle of scale range
  useEffect(() => {
    if (poll.options.length > 10) {
      const isNumeric = poll.options.every(opt => /^\d+$/.test(opt.text.trim()));
      if (isNumeric) {
        const values = poll.options.map(opt => parseInt(opt.text.trim(), 10));
        const min = Math.min(...values);
        const max = Math.max(...values);
        const middle = Math.round((min + max) / 2);
        setSliderValue(middle);
      }
    }
  }, [poll.options]);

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

  const handleOpenMenu = () => {
    setShowMenu(true);
  };

  const handleReport = () => {
    setShowMenu(false);
    Alert.alert('Спасибо', 'Ваша жалоба отправлена на модерацию');
  };

  const handleNotInterested = () => {
    setShowMenu(false);
    Alert.alert('Понятно', 'Мы покажем меньше таких опросов');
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

  // Check if poll is a scale type (many numeric options like 1-10 or 1-100)
  function isScaleType(): boolean {
    if (localOptions.length < 5) return false;
    // Check if all options are numeric
    return localOptions.every(opt => /^\d+$/.test(opt.text.trim()));
  }

  // Check if it's a large scale (more than 10 options) - use slider
  function isLargeScale(): boolean {
    return isScaleType() && localOptions.length > 10;
  }

  // Get min and max values for scale
  function getScaleRange(): { min: number; max: number } {
    const values = localOptions.map(opt => parseInt(opt.text.trim(), 10));
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }

  // Handle slider vote
  const handleSliderVote = () => {
    if (poll.hasVoted || isVoting) return;

    // Find the option that matches the slider value (rounded)
    const roundedValue = Math.round(sliderValue);
    let targetOption = localOptions.find(opt => parseInt(opt.text.trim(), 10) === roundedValue);

    // If no exact match, find the closest option
    if (!targetOption && localOptions.length > 0) {
      let closestOption = localOptions[0];
      let closestDiff = Math.abs(parseInt(localOptions[0].text.trim(), 10) - roundedValue);

      localOptions.forEach(opt => {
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
  };

  // Get average vote for results display
  function getAverageVote(): number {
    let totalWeightedVotes = 0;
    let totalVotes = 0;

    localOptions.forEach(opt => {
      const value = parseInt(opt.text.trim(), 10);
      totalWeightedVotes += value * opt.voteCount;
      totalVotes += opt.voteCount;
    });

    return totalVotes > 0 ? Math.round(totalWeightedVotes / totalVotes) : 0;
  }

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
            // Results View - check if it's a scale
            isLargeScale() ? (
              // Large scale results - show average and user's vote
              <View style={styles.sliderResultsContainer}>
                <View style={styles.sliderResultRow}>
                  <View style={styles.sliderResultItem}>
                    <Text style={styles.sliderResultLabel}>Среднее</Text>
                    <Text style={styles.sliderResultValue}>{getAverageVote()}</Text>
                  </View>
                  <View style={styles.sliderResultDivider} />
                  <View style={styles.sliderResultItem}>
                    <Text style={styles.sliderResultLabel}>Ваш голос</Text>
                    <Text style={[styles.sliderResultValue, styles.sliderResultValueHighlight]}>
                      {localOptions.find(o => o.id === selectedOption)?.text || '-'}
                    </Text>
                  </View>
                </View>
                <View style={styles.sliderResultBar}>
                  <View style={styles.sliderResultBarTrack}>
                    <View
                      style={[
                        styles.sliderResultBarAverage,
                        { left: `${((getAverageVote() - getScaleRange().min) / (getScaleRange().max - getScaleRange().min)) * 100}%` },
                      ]}
                    />
                  </View>
                  <View style={styles.sliderResultBarLabels}>
                    <Text style={styles.sliderMinMax}>{getScaleRange().min}</Text>
                    <Text style={styles.sliderMinMax}>{getScaleRange().max}</Text>
                  </View>
                </View>
                <Text style={styles.totalVotesText}>
                  Всего: {localTotalVotes} {getVotesWord(localTotalVotes)}
                </Text>
              </View>
            ) : isScaleType() ? (
              // Small scale results - show grid
              <View style={styles.scaleResultsContainer}>
                <View style={styles.scaleResultsGrid}>
                  {localOptions.map((option) => {
                    const percentage = getVotePercentage(option);
                    const isSelected = selectedOption === option.id;
                    return (
                      <View
                        key={option.id}
                        style={[
                          styles.scaleResultItem,
                          isSelected && styles.scaleResultItemSelected,
                        ]}
                      >
                        <Text style={[
                          styles.scaleResultNumber,
                          isSelected && styles.scaleResultNumberSelected,
                        ]}>{option.text}</Text>
                        <Text style={styles.scaleResultPercent}>{percentage}%</Text>
                      </View>
                    );
                  })}
                </View>
                <Text style={styles.totalVotesText}>
                  Всего: {localTotalVotes} {getVotesWord(localTotalVotes)}
                </Text>
              </View>
            ) : (
              // Regular results
              localOptions.map((option) => {
                const percentage = getVotePercentage(option);
                const isSelected = selectedOption === option.id;

                return (
                  <View key={option.id} style={styles.resultContainer}>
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
            )
          ) : (
            // Voting Buttons - check if it's a scale
            isLargeScale() ? (
              // Large scale (1-100) - use slider
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderValue}>{Math.round(sliderValue)}</Text>
                <View style={styles.sliderWrapper}>
                  <Text style={styles.sliderMinMax}>{getScaleRange().min}</Text>
                  <Slider
                    style={styles.slider}
                    minimumValue={getScaleRange().min}
                    maximumValue={getScaleRange().max}
                    step={1}
                    value={sliderValue}
                    onValueChange={(val) => setSliderValue(Math.round(val))}
                    minimumTrackTintColor={BrandColors.primary}
                    maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                    thumbTintColor={BrandColors.primary}
                    disabled={isVoting}
                  />
                  <Text style={styles.sliderMinMax}>{getScaleRange().max}</Text>
                </View>
                <Pressable
                  style={({ pressed }) => [
                    styles.voteSubmitButton,
                    isVoting && styles.buttonDisabled,
                    pressed && styles.voteSubmitButtonPressed,
                  ]}
                  onPress={handleSliderVote}
                  disabled={isVoting}
                >
                  <Text style={styles.voteSubmitButtonText}>Проголосовать</Text>
                </Pressable>
              </View>
            ) : isScaleType() ? (
              // Small scale (1-10) - use grid
              <View style={styles.scaleContainer}>
                <View style={styles.scaleGrid}>
                  {localOptions.map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={styles.scaleButton}
                      onPress={() => handleVote(option.id)}
                      activeOpacity={0.7}
                      disabled={isVoting}
                    >
                      <Text style={styles.scaleButtonText}>{option.text}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ) : (
              // Regular voting buttons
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
            )
          )}
        </View>

        {/* XP Hint */}
        {!showResults && (
          <View style={styles.xpHint}>
            <Ionicons name="star" size={14} color={BrandColors.primary} />
            <Text style={styles.xpHintText}>+10 XP за голосование</Text>
          </View>
        )}

        {/* Creator Info + Menu */}
        <View style={styles.creatorRow}>
          {poll.creator && (
            <View style={styles.creatorContainer}>
              <View style={styles.creatorAvatar}>
                {poll.creator.avatar ? (
                  <Image source={{ uri: poll.creator.avatar }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>
                    {(poll.creator.username || poll.creator.email?.split('@')[0] || 'U')[0].toUpperCase()}
                  </Text>
                )}
              </View>
              <Text style={styles.creatorName}>
                {poll.creator.username || poll.creator.email?.split('@')[0] || 'Автор'}
              </Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            {/* Like */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleFavorite}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isFavorite ? "heart" : "heart-outline"}
                size={22}
                color={isFavorite ? "#FF453A" : BrandColors.white}
              />
            </TouchableOpacity>

            {/* Share */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleShare}
              activeOpacity={0.7}
            >
              <Ionicons
                name="share-outline"
                size={22}
                color={BrandColors.white}
              />
            </TouchableOpacity>

            {/* Menu */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleOpenMenu}
              activeOpacity={0.7}
            >
              <Ionicons
                name="ellipsis-horizontal"
                size={22}
                color={BrandColors.white}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu Modal */}
        <Modal
          visible={showMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowMenu(false)}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setShowMenu(false)}>
            <View style={styles.menuModal}>
              {/* Like */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setShowMenu(false);
                  handleFavorite();
                }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isFavorite ? "heart" : "heart-outline"}
                  size={22}
                  color={isFavorite ? "#FF453A" : BrandColors.white}
                />
                <Text style={styles.menuItemText}>
                  {isFavorite ? 'Убрать из избранного' : 'В избранное'}
                </Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* Share */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setShowMenu(false);
                  handleShare();
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="share-outline" size={22} color={BrandColors.white} />
                <Text style={styles.menuItemText}>Поделиться</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* Not interested */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleNotInterested}
                activeOpacity={0.7}
              >
                <Ionicons name="eye-off-outline" size={22} color={BrandColors.white} />
                <Text style={styles.menuItemText}>Не интересует</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* Report */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleReport}
                activeOpacity={0.7}
              >
                <Ionicons name="flag-outline" size={22} color="#FF453A" />
                <Text style={[styles.menuItemText, { color: '#FF453A' }]}>Пожаловаться</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              {/* Cancel */}
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => setShowMenu(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close-outline" size={22} color={BrandColors.grayLight} />
                <Text style={[styles.menuItemText, { color: BrandColors.grayLight }]}>Отмена</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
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
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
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
  // Scale styles (for 1-10 type polls)
  scaleContainer: {
    marginBottom: 8,
  },
  scaleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  scaleButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scaleButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: BrandColors.white,
  },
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
  // Slider styles for large scales (1-100)
  sliderContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  sliderValue: {
    fontSize: 48,
    fontWeight: '700',
    color: BrandColors.primary,
    marginBottom: 16,
  },
  sliderWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 8,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 8,
  },
  sliderMinMax: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.grayLight,
    minWidth: 30,
    textAlign: 'center',
  },
  voteSubmitButton: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    marginTop: 20,
  },
  voteSubmitButtonPressed: {
    backgroundColor: BrandColors.primaryDark,
    transform: [{ scale: 0.98 }],
  },
  voteSubmitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  // Slider results styles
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
    fontSize: 32,
    fontWeight: '700',
    color: BrandColors.white,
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
  // Menu Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  menuModal: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    width: '100%',
    maxWidth: 300,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 14,
  },
  menuItemText: {
    fontSize: 17,
    fontWeight: '500',
    color: BrandColors.white,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
});
