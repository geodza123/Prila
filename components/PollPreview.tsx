import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BrandColors } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PollPreviewProps {
  question: string;
  backgroundImage: string;
  options: string[];
}

export default function PollPreview({ question, backgroundImage, options }: PollPreviewProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const handleOptionPress = (index: number) => {
    setSelectedOption(index);
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={{ uri: backgroundImage }}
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
            <Text style={styles.question}>{question}</Text>
          </View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            {selectedOption === null ? (
              // Show voting buttons
              options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.voteButton}
                  onPress={() => handleOptionPress(index)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.voteButtonText}>{option}</Text>
                </TouchableOpacity>
              ))
            ) : (
              // Show results after selection
              options.map((option, index) => {
                const isSelected = selectedOption === index;
                // Mock percentage for preview
                const percentage = isSelected ? 45 : Math.floor(Math.random() * 30 + 15);

                return (
                  <View key={index} style={styles.resultContainer}>
                    <View style={styles.resultHeader}>
                      <Text
                        style={[
                          styles.optionText,
                          isSelected && styles.selectedOptionText,
                        ]}
                      >
                        {option}
                      </Text>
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
                  </View>
                );
              })
            )}
          </View>

          {/* Reset hint */}
          {selectedOption !== null && (
            <Text style={styles.resetHint}>Нажмите на вариант для сброса</Text>
          )}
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
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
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
  resetHint: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  },
});
