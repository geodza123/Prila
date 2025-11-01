import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { Poll, PollOption } from '@/types/poll';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => void;
  onLike: (pollId: string) => void;
}

export default function PollCard({ poll, onVote, onLike }: PollCardProps) {
  const [showResults, setShowResults] = useState(poll.hasVoted);
  const [selectedOption, setSelectedOption] = useState<string | undefined>(poll.userVotedOptionId);
  const [isLiked, setIsLiked] = useState(poll.isLiked);

  const handleVote = (optionId: string) => {
    if (poll.hasVoted) return;

    setSelectedOption(optionId);
    setShowResults(true);
    onVote(poll.id, optionId);
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    onLike(poll.id);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Посмотри этот опрос в PhotoVote: ${poll.question}`,
        // TODO: Add deeplink URL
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
            // TODO: Send report to API
            console.log('Report poll:', poll.id);
            Alert.alert('Спасибо', 'Ваша жалоба отправлена на модерацию');
          },
        },
        {
          text: 'Не интересует',
          onPress: () => {
            console.log('Not interested:', poll.id);
            Alert.alert('Понятно', 'Мы покажем меньше таких опросов');
          },
        },
        { text: 'Отмена', style: 'cancel' },
      ]
    );
  };

  const getVotePercentage = (option: PollOption) => {
    if (poll.totalVotes === 0) return 0;
    return Math.round((option.votes / poll.totalVotes) * 100);
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: poll.backgroundImage }}
        style={styles.backgroundImage}
        resizeMode="cover"
      >
        {/* Gradient Overlay */}
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
          style={styles.gradient}
        >
          {/* Question */}
          <View style={styles.questionContainer}>
            {poll.isOfficial && (
              <View style={styles.officialBadge}>
                <IconSymbol size={14} name="checkmark.seal.fill" color={BrandColors.primary} />
                <Text style={styles.officialText}>Официально</Text>
              </View>
            )}
            <Text style={styles.question}>{poll.question}</Text>
          </View>

          {/* Voting Buttons or Results */}
          <View style={styles.optionsContainer}>
            {showResults ? (
              // Results View
              poll.options.map((option) => {
                const percentage = getVotePercentage(option);
                const isSelected = selectedOption === option.id;
                const isCorrect = option.isCorrect;
                const isQuiz = poll.type === 'quiz';

                return (
                  <View
                    key={option.id}
                    style={[
                      styles.resultContainer,
                      isQuiz && isCorrect && styles.correctAnswerContainer,
                      isQuiz && isSelected && !isCorrect && styles.wrongAnswerContainer,
                    ]}
                  >
                    <View style={styles.resultHeader}>
                      <View style={styles.optionTextContainer}>
                        <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                          {option.text}
                        </Text>
                        {isQuiz && isCorrect && (
                          <IconSymbol size={18} name="checkmark.circle.fill" color="#4CAF50" />
                        )}
                        {isQuiz && isSelected && !isCorrect && (
                          <IconSymbol size={18} name="xmark.circle.fill" color="#FF3B30" />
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
                          isQuiz && isCorrect && styles.correctProgressBar,
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            ) : (
              // Voting Buttons
              poll.options.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={styles.voteButton}
                  onPress={() => handleVote(option.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.voteButtonText}>{option.text}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Side Panel */}
          <View style={styles.sidePanel}>
            {/* Like Button */}
            <TouchableOpacity
              style={styles.sidePanelButton}
              onPress={handleLike}
              activeOpacity={0.7}
            >
              <View style={styles.iconContainer}>
                <IconSymbol
                  size={32}
                  name={isLiked ? 'heart.fill' : 'heart'}
                  color={isLiked ? '#FF3B30' : BrandColors.white}
                />
              </View>
              <Text style={styles.sidePanelText}>{poll.likesCount}</Text>
            </TouchableOpacity>

            {/* Share Button */}
            <TouchableOpacity
              style={styles.sidePanelButton}
              onPress={handleShare}
              activeOpacity={0.7}
            >
              <View style={styles.iconContainer}>
                <IconSymbol size={32} name="square.and.arrow.up" color={BrandColors.white} />
              </View>
            </TouchableOpacity>

            {/* Menu Button */}
            <TouchableOpacity
              style={styles.sidePanelButton}
              onPress={handleReport}
              activeOpacity={0.7}
            >
              <View style={styles.iconContainer}>
                <IconSymbol size={32} name="ellipsis" color={BrandColors.white} />
              </View>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ImageBackground>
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
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingTop: 120,
    paddingBottom: 140,
    paddingHorizontal: 24,
  },
  questionContainer: {
    marginBottom: 32,
    paddingHorizontal: 8,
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
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  officialText: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  question: {
    fontSize: 32,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'left',
    lineHeight: 40,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  optionsContainer: {
    gap: 14,
    marginBottom: 20,
  },
  voteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  voteButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  resultContainer: {
    marginBottom: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  correctAnswerContainer: {
    borderColor: 'rgba(76, 175, 80, 0.5)',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  wrongAnswerContainer: {
    borderColor: 'rgba(255, 59, 48, 0.5)',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  optionTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    flex: 1,
  },
  selectedOptionText: {
    color: BrandColors.primary,
  },
  percentageText: {
    fontSize: 20,
    fontWeight: '700',
    color: BrandColors.white,
    marginLeft: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 4,
  },
  selectedProgressBar: {
    backgroundColor: BrandColors.primary,
  },
  correctProgressBar: {
    backgroundColor: '#4CAF50',
  },
  sidePanel: {
    position: 'absolute',
    right: 12,
    bottom: 140,
    gap: 24,
  },
  sidePanelButton: {
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sidePanelText: {
    fontSize: 13,
    color: BrandColors.white,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});
