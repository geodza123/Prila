import { BrandColors, SharedStyles } from '@/constants/theme';
import { useChangeVote } from '@/hooks/usePolls';
import { api } from '@/lib/api';
import { Poll } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';

/** Маппинг английских категорий из БД на русские названия */
const CATEGORY_LABELS: Record<string, string> = {
  fashion: 'Мода',
  riddle: 'Загадка',
  didyouknow: 'Знания',
  sport: 'Спорт',
  music: 'Музыка',
  movies: 'Кино',
  food: 'Еда',
  travel: 'Путешествия',
  tech: 'Технологии',
  animals: 'Животные',
  art: 'Искусство',
  science: 'Наука',
  nature: 'Природа',
  gaming: 'Игры',
  lifestyle: 'Стиль жизни',
  other: 'Разное',
  general: 'Общее',
};

function translateCategory(category: string): string {
  return CATEGORY_LABELS[category.toLowerCase()] || category;
}
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { ImageViewer } from './ImageViewer';
import {
  PollCreatorRow,
  PollImageCarousel,
  PollMenu,
  PollOptions,
  PollResults,
  PollScaleInput,
  PollScaleResults,
} from './polls';
import CommentsSheet from './polls/CommentsSheet';
import { useTourMeasurements } from '@/contexts/TourMeasurementsContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const VOTE_CHANGE_WINDOW_MS = 5 * 60 * 1000;

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => void;
  onFavorite: (pollId: string) => void;
  onFollow?: (userId: string) => void;
  onCreatorPress?: (userId: string) => void;
  isVoting?: boolean;
  currentUserId?: string;
  /** Первая карточка в ленте — регистрирует свои кнопки в TourMeasurementsContext */
  isFirstCard?: boolean;
}

export default function PollCard({
  poll,
  onVote,
  onFavorite,
  onFollow,
  onCreatorPress,
  isVoting,
  currentUserId,
  isFirstCard = false,
}: PollCardProps) {
  const isOwnPoll = currentUserId ? poll.creatorId === currentUserId : false;
  const { registerRef } = useTourMeasurements();
  const [showResults, setShowResults] = useState(poll.hasVoted || isOwnPoll || false);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(poll.votedOptionId || undefined);
  const [isFavorite, setIsFavorite] = useState(poll.isFavorite || false);
  const [isFollowing, setIsFollowing] = useState(poll.creator?.isFollowing || false);
  const [localTotalVotes, setLocalTotalVotes] = useState(poll.totalVotes);
  const [localOptions, setLocalOptions] = useState(poll.options);
  const [showMenu, setShowMenu] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [viewerImageIndex, setViewerImageIndex] = useState(0);
  const [isChangingVote, setIsChangingVote] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  const changeVoteMutation = useChangeVote();

  // Double tap detection
  const lastTapRef = useRef<number>(0);
  const singleTapTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const DOUBLE_TAP_DELAY = 300; // ms
  const [showComments, setShowComments] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  // Обратная связь для викторин (правильно / неправильно)
  const [quizFeedback, setQuizFeedback] = useState<{ isCorrect: boolean; xp: number } | null>(null);
  const [feedbackShown, setFeedbackShown] = useState(poll.hasVoted);

  useEffect(() => {
    // If user voted in this session, and correctOptionId just arrived from the server
    if (poll.type === 'quiz' && poll.hasVoted && poll.correctOptionId && !feedbackShown) {
      setFeedbackShown(true);
      const isCorrect = selectedOption === poll.correctOptionId;
      setQuizFeedback({ isCorrect, xp: isCorrect ? 25 : 10 });
      setTimeout(() => setQuizFeedback(null), 2500);
    }
  }, [poll.type, poll.hasVoted, poll.correctOptionId, selectedOption, feedbackShown]);

  // Стейт для видимости контента (вопрос, варианты, кнопки)
  const hasImage = !!poll.imageUrl || poll.options.some((opt) => opt.imageUrl);
  const [showContent, setShowContent] = useState(!hasImage);
  const fadeAnim = useRef(new Animated.Value(!hasImage ? 1 : 0)).current;

  // Подсказка «Тапните» — только первые 3 раза, потом навсегда скрыта
  const TAP_HINT_KEY = '@photowite_tap_hint_count';
  const [shouldShowHint, setShouldShowHint] = useState(false);
  useEffect(() => {
    if (!hasImage) return;
    AsyncStorage.getItem(TAP_HINT_KEY).then((val) => {
      const count = parseInt(val || '0', 10);
      if (count < 3) setShouldShowHint(true);
    });
  }, [hasImage]);

  // Плавное появление контента
  useEffect(() => {
    // Когда контент показывается впервые — засчитываем просмотр подсказки
    if (showContent && shouldShowHint) {
      setShouldShowHint(false);
      AsyncStorage.getItem(TAP_HINT_KEY).then((val) => {
        const count = parseInt(val || '0', 10);
        AsyncStorage.setItem(TAP_HINT_KEY, String(count + 1));
      });
    }
    Animated.timing(fadeAnim, {
      toValue: showContent ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [showContent, fadeAnim]);

  // Таймер обратного отсчёта после голосования
  useEffect(() => {
    if (!poll.votedAt) {
      setTimeRemaining(null);
      return;
    }

    const votedTime = new Date(poll.votedAt).getTime();
    const updateTimer = () => {
      const remaining = VOTE_CHANGE_WINDOW_MS - (Date.now() - votedTime);
      setTimeRemaining(remaining > 0 ? remaining : 0);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [poll.votedAt]);

  const isQuiz = poll.type === 'quiz';
  const canChangeVote = !isQuiz && timeRemaining !== null && timeRemaining > 0;

  // Sync with poll data changes
  useEffect(() => {
    setShowResults(poll.hasVoted || isOwnPoll || false);
    setSelectedOption(poll.votedOptionId || undefined);
    setIsFavorite(poll.isFavorite || false);
    setIsFollowing(poll.creator?.isFollowing || false);
    setLocalTotalVotes(poll.totalVotes);
    setLocalOptions(poll.options);
    if (!canChangeVote) setIsChangingVote(false);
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
    // Режим смены голоса
    if (isChangingVote && canChangeVote && !isQuiz) {
      if (optionId === selectedOption) return;
      const oldOptionId = selectedOption;
      setSelectedOption(optionId);
      setIsChangingVote(false);
      setLocalOptions((prev) =>
        prev.map((opt) => {
          if (opt.id === oldOptionId) return { ...opt, voteCount: Math.max(0, opt.voteCount - 1) };
          if (opt.id === optionId) return { ...opt, voteCount: opt.voteCount + 1 };
          return opt;
        })
      );
      changeVoteMutation.mutate({ pollId: poll.id, optionId });
      return;
    }

    if (poll.hasVoted || isVoting || isOwnPoll) return;

    setSelectedOption(optionId);
    setShowResults(true);
    setLocalTotalVotes((prev) => prev + 1);
    setLocalOptions((prev) =>
      prev.map((opt) => (opt.id === optionId ? { ...opt, voteCount: opt.voteCount + 1 } : opt))
    );

    // Обратная связь покажется эффектом, когда сервер вернет correctOptionId
    onVote(poll.id, optionId);
  };

  const handleSliderVote = () => {
    if (isVoting || isOwnPoll) return;
    if (poll.hasVoted && !isChangingVote) return;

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
      // При переголосовании на шкале разрешаем выбор того же варианта
      if (isChangingVote && canChangeVote && !isQuiz) {
        const oldOptionId = selectedOption;
        setSelectedOption(targetOption.id);
        setIsChangingVote(false);
        if (oldOptionId !== targetOption.id) {
          setLocalOptions((prev) =>
            prev.map((opt) => {
              if (opt.id === oldOptionId) return { ...opt, voteCount: Math.max(0, opt.voteCount - 1) };
              if (opt.id === targetOption!.id) return { ...opt, voteCount: opt.voteCount + 1 };
              return opt;
            })
          );
        }
        changeVoteMutation.mutate({ pollId: poll.id, optionId: targetOption.id });
        return;
      }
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

    Alert.prompt(
      'Пожаловаться',
      'Опишите причину жалобы (спам, порнография, оскорбления и т.д.):',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Отправить',
          onPress: async (reason?: string) => {
            if (!reason?.trim()) return;
            try {
              await api.reportPoll(poll.id, reason.trim());
              Alert.alert('Спасибо', 'Ваша жалоба отправлена на модерацию');
            } catch (error: any) {
              Alert.alert('Ошибка', error.message || 'Не удалось отправить жалобу');
            }
          }
        }
      ]
    );
  };

  const handleNotInterested = async () => {
    setShowMenu(false);
    setIsHidden(true);
    try {
      await api.hidePoll(poll.id);
    } catch {
      setIsHidden(false);
    }
  };



  const backgroundImage = poll.imageUrl || null;
  const hasOptionImages = poll.options.some((opt) => opt.imageUrl);
  const hasCarouselImages = poll.carouselImages && poll.carouselImages.length > 1;

  // Собираем все изображения опроса для полноэкранного просмотра
  const allImages = useMemo(() => {
    if (hasCarouselImages) {
      return poll.carouselImages!.filter(Boolean);
    }
    if (hasOptionImages) {
      return poll.options.map((opt) => opt.imageUrl).filter(Boolean) as string[];
    }
    if (backgroundImage) {
      return [backgroundImage];
    }
    return [];
  }, [hasCarouselImages, hasOptionImages, backgroundImage, poll.carouselImages, poll.options]);

  // Double tap to open full-screen image viewer, Single tap to show/hide content
  const handleImageTap = useCallback((index: number = 0) => {
    const now = Date.now();
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      if (singleTapTimeoutRef.current) {
        clearTimeout(singleTapTimeoutRef.current);
        singleTapTimeoutRef.current = null;
      }
      if (allImages.length > 0) {
        setViewerImageIndex(index);
        setShowImageViewer(true);
      }
    } else {
      singleTapTimeoutRef.current = setTimeout(() => {
        setShowContent((prev) => !prev);
      }, DOUBLE_TAP_DELAY) as unknown as NodeJS.Timeout;
    }
    lastTapRef.current = now;
  }, [allImages]);

  if (isHidden) return null;

  return (
    <View style={styles.card}>
      {/* Image Section: carouselImages > карусель опций > фоновое фото > ничего */}
      {hasCarouselImages ? (
        <PollImageCarousel
          options={poll.carouselImages!.map((url, i) => ({ id: `carousel-${i}`, text: '', imageUrl: url, voteCount: 0, order: i, pollId: poll.id }))}
          onImageTap={handleImageTap}
        />
      ) : hasOptionImages ? (
        <PollImageCarousel options={localOptions} onImageTap={handleImageTap} />
      ) : backgroundImage ? (
        <Pressable onPress={() => handleImageTap(0)}>
          <View style={styles.cardImage}>
            <Image
              source={{ uri: backgroundImage }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
              placeholder={{ blurhash: 'L6Pj0^jE.AyE_3t7t7R**0o#DgR4' }}
              transition={200}
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.4)']}
              style={styles.imageOverlay}
            >
              <View style={styles.categoryContainer}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{translateCategory(poll.category)}</Text>
                </View>
              </View>
            </LinearGradient>
            {/* Подсказка для новичков (первые 3 раза) */}
            {!showContent && shouldShowHint && (
              <View style={styles.tapHintContainer}>
                <Ionicons name="hand-right-outline" size={28} color="rgba(255,255,255,0.8)" />
                <Text style={styles.tapHintText}>Тапните для голосования</Text>
              </View>
            )}
          </View>
        </Pressable>
      ) : null}

      {/* Content Section */}
      {showContent && (
        <Animated.View style={[{ opacity: fadeAnim }]}>
          <View style={styles.contentSection}>
            {/* Category badges when no image */}
            {!backgroundImage && (
              <View style={styles.categoryContainer}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{translateCategory(poll.category)}</Text>
                </View>
              </View>
            )}

            {/* Title */}
            <View style={styles.titleContainer}>
              <Text style={styles.title}>{poll.title}</Text>
            </View>

            {/* Options / Results */}
            <View style={styles.optionsContainer}>
              {showResults && !isChangingVote ? (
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
                    correctOptionId={poll.correctOptionId}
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

            {/* Vote Timer */}
            {showResults && canChangeVote && !isOwnPoll && !isQuiz && (
              <View style={styles.timerContainer}>
                <View style={styles.timerLeft}>
                  <Ionicons name="time-outline" size={16} color={BrandColors.grayLight} />
                  <Text style={styles.timerText}>
                    {Math.floor((timeRemaining || 0) / 60000)}:{String(Math.floor(((timeRemaining || 0) % 60000) / 1000)).padStart(2, '0')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.changeVoteButton, isChangingVote && styles.changeVoteButtonActive]}
                  onPress={() => setIsChangingVote(!isChangingVote)}
                >
                  <Ionicons name="swap-horizontal" size={16} color={isChangingVote ? BrandColors.dark : BrandColors.white} />
                  <Text style={[styles.changeVoteText, isChangingVote && styles.changeVoteTextActive]}>
                    {isChangingVote ? 'Отмена' : 'Изменить голос'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Quiz Explanation — показываем после голосования и получения правильного ответа */}
            {showResults && isQuiz && poll.explanation && poll.correctOptionId && (
              <View style={[styles.explanationContainer, selectedOption === poll.correctOptionId && styles.explanationContainerCorrect]}>
                <View style={styles.explanationHeader}>
                  {selectedOption === poll.correctOptionId ? (
                    <>
                      <Ionicons name="checkmark-circle" size={18} color="#4CAF50" />
                      <Text style={[styles.explanationTitle, { color: '#4CAF50' }]}>Отлично, ты угадал!</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="close-circle" size={18} color="#FF6B6B" />
                      <Text style={[styles.explanationTitle, { color: '#FF6B6B' }]}>Не угадал</Text>
                    </>
                  )}
                </View>
                <Text style={styles.explanationText}>{poll.explanation}</Text>
              </View>
            )}
          </View>

          {/* Comment Button */}
          <TouchableOpacity
            ref={(ref) => { if (isFirstCard && ref) setTimeout(() => { registerRef('comment', ref) }, 800) }}
            style={styles.commentButton}
            onPress={() => setShowComments(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-outline" size={20} color="rgba(255,255,255,0.7)" />
            <Text style={styles.commentButtonText}>
              {poll.commentsCount > 0 ? `${poll.commentsCount} комментари${poll.commentsCount === 1 ? 'й' : poll.commentsCount < 5 ? 'я' : 'ев'}` : 'Комментировать'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Автор и меню — всегда видимы */}
      <View style={styles.contentSection}>
        <PollCreatorRow
          creator={poll.creator}
          isFavorite={isFavorite}
          isFollowing={isFollowing}
          isOwnPoll={isOwnPoll}
          showFollowButton={!!onFollow}
          isFirstCard={isFirstCard}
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
      </View>

      {/* Comments Sheet */}
      <CommentsSheet
        pollId={poll.id}
        visible={showComments}
        onClose={() => setShowComments(false)}
        commentsCount={poll.commentsCount}
      />

      {/* Quiz Feedback — компактный баннер */}
      {quizFeedback && (
        <View style={[styles.quizFeedbackBanner, quizFeedback.isCorrect ? styles.quizCorrect : styles.quizIncorrect]}>
          <Ionicons
            name={quizFeedback.isCorrect ? 'checkmark-circle' : 'close-circle'}
            size={22}
            color={BrandColors.white}
          />
          <Text style={styles.quizFeedbackText}>
            {quizFeedback.isCorrect ? 'Правильно!' : 'Неверно'}
          </Text>
          <Text style={styles.quizFeedbackXp}>+{quizFeedback.xp} XP</Text>
        </View>
      )}

      {/* Full-screen image viewer */}
      {allImages.length > 0 && (
        <ImageViewer
          images={allImages}
          initialIndex={viewerImageIndex}
          visible={showImageViewer}
          onClose={() => setShowImageViewer(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: BrandColors.darkElevated,
    borderRadius: 16,
    overflow: 'hidden',
    ...SharedStyles.neonBorder,
    ...SharedStyles.neonGlow,
  },
  cardImage: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  imageOverlay: {
    flex: 1,
    justifyContent: 'flex-start',
    padding: 16,
  },
  tapHintContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    zIndex: 10,
  },
  tapHintText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10
  },
  contentSection: {
    padding: 16,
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
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  categoryBadge: {
    backgroundColor: BrandColors.glow,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
    textTransform: 'capitalize',
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  optionsContainer: {
    marginBottom: 12,
  },
  xpHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 12,
  },
  xpHintText: {
    fontSize: 13,
    color: BrandColors.grayLight,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.grayLight,
    fontVariant: ['tabular-nums'],
  },
  changeVoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BrandColors.surfaceHover,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  changeVoteButtonActive: {
    backgroundColor: BrandColors.white,
  },
  changeVoteText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
  changeVoteTextActive: {
    color: BrandColors.dark,
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: BrandColors.surfaceBorder,
  },
  commentButtonText: {
    fontSize: 13,
    color: BrandColors.textSecondary,
  },
  quizFeedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  quizCorrect: {
    backgroundColor: 'rgba(34, 197, 94, 0.9)',
  },
  quizIncorrect: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
  },
  quizFeedbackText: {
    fontSize: 15,
    fontWeight: '700',
    color: BrandColors.white,
  },
  quizFeedbackXp: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  explanationContainer: {
    marginTop: 12,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.25)',
    borderRadius: 12,
    padding: 14,
  },
  explanationContainerCorrect: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: 'rgba(76, 175, 80, 0.25)',
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  explanationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFD700',
  },
  explanationText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    lineHeight: 20,
  },
});
