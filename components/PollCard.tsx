import { BrandColors } from '@/constants/theme';
import { Poll } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ImageViewer } from './ImageViewer';
import {
  PollCreatorRow,
  PollMenu,
  PollOptions,
  PollResults,
  PollScaleInput,
  PollScaleResults,
} from './polls';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => void;
  onFavorite: (pollId: string) => void;
  onFollow?: (userId: string) => void;
  onCreatorPress?: (userId: string) => void;
  isVoting?: boolean;
  currentUserId?: string;
}

export default function PollCard({
  poll,
  onVote,
  onFavorite,
  onFollow,
  onCreatorPress,
  isVoting,
  currentUserId,
}: PollCardProps) {
  const isOwnPoll = currentUserId ? poll.creatorId === currentUserId : false;
  const [showResults, setShowResults] = useState(poll.hasVoted || isOwnPoll || false);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(poll.votedOptionId || undefined);
  const [isFavorite, setIsFavorite] = useState(poll.isFavorite || false);
  const [isFollowing, setIsFollowing] = useState(poll.creator?.isFollowing || false);
  const [localTotalVotes, setLocalTotalVotes] = useState(poll.totalVotes);
  const [localOptions, setLocalOptions] = useState(poll.options);
  const [showMenu, setShowMenu] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);
  const [showImageViewer, setShowImageViewer] = useState(false);

  // Double tap detection
  const lastTapRef = useRef<number>(0);
  const DOUBLE_TAP_DELAY = 300; // ms



  // Sync with poll data changes
  useEffect(() => {
    setShowResults(poll.hasVoted || isOwnPoll || false);
    setSelectedOption(poll.votedOptionId || undefined);
    setIsFavorite(poll.isFavorite || false);
    setIsFollowing(poll.creator?.isFollowing || false);
    setLocalTotalVotes(poll.totalVotes);
    setLocalOptions(poll.options);
  }, [poll]);

  // Initialize slider value to middle of scale range
  useEffect(() => {
    if (poll.options.length > 10) {
      const isNumeric = poll.options.every((opt) => /^\d+$/.test(opt.text.trim()));
      if (isNumeric) {
        const values = poll.options.map((opt) => parseInt(opt.text.trim(), 10));
        const min = Math.min(...values);
        const max = Math.max(...values);
        setSliderValue(Math.round((min + max) / 2));
      }
    }
  }, [poll.options]);

  // Check if poll is a scale type
  const isScaleType = (): boolean => {
    if (localOptions.length < 5) return false;
    return localOptions.every((opt) => /^\d+$/.test(opt.text.trim()));
  };

  const isLargeScale = (): boolean => {
    return isScaleType() && localOptions.length > 10;
  };

  // Handlers
  const handleVote = (optionId: string) => {
    if (poll.hasVoted || isVoting || isOwnPoll) return;

    setSelectedOption(optionId);
    setShowResults(true);
    setLocalTotalVotes((prev) => prev + 1);
    setLocalOptions((prev) =>
      prev.map((opt) => (opt.id === optionId ? { ...opt, voteCount: opt.voteCount + 1 } : opt))
    );

    onVote(poll.id, optionId);
  };

  const handleSliderVote = () => {
    if (poll.hasVoted || isVoting || isOwnPoll) return;

    const roundedValue = Math.round(sliderValue);
    let targetOption = localOptions.find((opt) => parseInt(opt.text.trim(), 10) === roundedValue);

    if (!targetOption && localOptions.length > 0) {
      let closestOption = localOptions[0];
      let closestDiff = Math.abs(parseInt(localOptions[0].text.trim(), 10) - roundedValue);

      localOptions.forEach((opt) => {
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

  const handleFavorite = () => {
    setIsFavorite(!isFavorite);
    onFavorite(poll.id);
  };

  const handleFollow = () => {
    if (!poll.creator || isOwnPoll) return;
    setIsFollowing(!isFollowing);
    onFollow?.(poll.creator.id);
  };

  const handleCreatorPress = () => {
    if (!poll.creator) return;
    onCreatorPress?.(poll.creator.id);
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
    setShowMenu(false);
    Alert.alert('Спасибо', 'Ваша жалоба отправлена на модерацию');
  };

  const handleNotInterested = () => {
    setShowMenu(false);
    Alert.alert('Понятно', 'Мы покажем меньше таких опросов');
  };

  const backgroundImage = poll.imageUrl || poll.options[0]?.imageUrl || null;

  // Double tap to open full-screen image viewer
  const handleImageTap = useCallback(() => {
    const now = Date.now();
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected - open image viewer
      if (backgroundImage) {
        setShowImageViewer(true);
      }
    }
    lastTapRef.current = now;
  }, [backgroundImage]);

  const renderContent = () => (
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

      {/* Options / Results */}
      <View style={styles.optionsContainer}>
        {showResults ? (
          isScaleType() ? (
            <PollScaleResults
              options={localOptions}
              totalVotes={localTotalVotes}
              selectedOptionId={selectedOption}
              isLargeScale={isLargeScale()}
            />
          ) : (
            <PollResults
              options={localOptions}
              totalVotes={localTotalVotes}
              selectedOptionId={selectedOption}
            />
          )
        ) : isScaleType() ? (
          <PollScaleInput
            options={localOptions}
            sliderValue={sliderValue}
            isVoting={isVoting || false}
            isLargeScale={isLargeScale()}
            onSliderChange={setSliderValue}
            onVote={handleVote}
            onSliderVote={handleSliderVote}
          />
        ) : (
          <PollOptions options={localOptions} isVoting={isVoting || false} onVote={handleVote} />
        )}
      </View>

      {/* XP Hint */}
      {!showResults && (
        <View style={styles.xpHint}>
          <Ionicons name="star" size={14} color={BrandColors.primary} />
          <Text style={styles.xpHintText}>+10 XP за голосование</Text>
        </View>
      )}

      {/* Creator Info + Actions */}
      <PollCreatorRow
        creator={poll.creator}
        isFavorite={isFavorite}
        isFollowing={isFollowing}
        isOwnPoll={isOwnPoll}
        showFollowButton={!!onFollow}
        onCreatorPress={handleCreatorPress}
        onFollow={handleFollow}
        onFavorite={handleFavorite}
        onShare={handleShare}
        onOpenMenu={() => setShowMenu(true)}
      />

      {/* Menu Modal */}
      <PollMenu
        visible={showMenu}
        isFavorite={isFavorite}
        onClose={() => setShowMenu(false)}
        onFavorite={handleFavorite}
        onShare={handleShare}
        onNotInterested={handleNotInterested}
        onReport={handleReport}
      />
    </>
  );

  return (
    <View style={styles.container}>
      {backgroundImage ? (
        <Pressable onPress={handleImageTap} style={styles.backgroundImage}>
          <ImageBackground source={{ uri: backgroundImage }} style={styles.backgroundImage} resizeMode="cover">
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.85)']}
              style={styles.gradient}
            >
              {renderContent()}
            </LinearGradient>
          </ImageBackground>
        </Pressable>
      ) : (
        <View style={[styles.backgroundImage, styles.noImageBackground]}>
          <View style={styles.gradient}>{renderContent()}</View>
        </View>
      )}

      {/* Full-screen image viewer */}
      {backgroundImage && (
        <ImageViewer
          images={[backgroundImage]}
          visible={showImageViewer}
          onClose={() => setShowImageViewer(false)}
        />
      )}
    </View>
  );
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
    marginBottom: 16,
    minHeight: 180, // Prevents layout shift when switching between input and results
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
});
