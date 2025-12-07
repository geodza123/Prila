import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { BrandColors } from '@/constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PollPreviewProps {
  question: string;
  backgroundImage: string;
  options: string[];
}

export default function PollPreview({ question, backgroundImage, options }: PollPreviewProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sliderValue, setSliderValue] = useState(50);

  const handleOptionPress = (index: number) => {
    setSelectedOption(index);
  };

  // Check if it's a large scale (numeric options, more than 10)
  const isLargeScale = useMemo(() => {
    if (options.length <= 10) return false;
    return options.every(opt => /^\d+$/.test(opt.trim()));
  }, [options]);

  // Get scale range
  const scaleRange = useMemo(() => {
    if (!isLargeScale) return { min: 1, max: 100 };
    const values = options.map(opt => parseInt(opt.trim(), 10));
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }, [options, isLargeScale]);

  // Initialize slider value to middle of range when it becomes a large scale
  useEffect(() => {
    if (isLargeScale) {
      const middleValue = Math.round((scaleRange.min + scaleRange.max) / 2);
      setSliderValue(middleValue);
    }
  }, [isLargeScale, scaleRange]);

  const handleSliderVote = () => {
    const roundedValue = Math.round(sliderValue);
    // Try exact match first
    let index = options.findIndex(opt => parseInt(opt.trim(), 10) === roundedValue);

    // If no exact match, find closest
    if (index === -1 && options.length > 0) {
      let closestIndex = 0;
      let closestDiff = Math.abs(parseInt(options[0].trim(), 10) - roundedValue);

      options.forEach((opt, i) => {
        const diff = Math.abs(parseInt(opt.trim(), 10) - roundedValue);
        if (diff < closestDiff) {
          closestDiff = diff;
          closestIndex = i;
        }
      });
      index = closestIndex;
    }

    if (index !== -1) {
      setSelectedOption(index);
    }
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
              // Show voting UI
              isLargeScale ? (
                // Large scale - show slider
                <View style={styles.sliderContainer}>
                  <Text style={styles.sliderValue}>{Math.round(sliderValue)}</Text>
                  <View style={styles.sliderWrapper}>
                    <Text style={styles.sliderMinMax}>{scaleRange.min}</Text>
                    <Slider
                      style={styles.slider}
                      minimumValue={scaleRange.min}
                      maximumValue={scaleRange.max}
                      step={1}
                      value={sliderValue}
                      onValueChange={(val) => setSliderValue(Math.round(val))}
                      minimumTrackTintColor={BrandColors.primary}
                      maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                      thumbTintColor={BrandColors.primary}
                    />
                    <Text style={styles.sliderMinMax}>{scaleRange.max}</Text>
                  </View>
                  <Pressable
                    style={({ pressed }) => [
                      styles.voteSubmitButton,
                      pressed && styles.voteSubmitButtonPressed,
                    ]}
                    onPress={handleSliderVote}
                  >
                    <Text style={styles.voteSubmitButtonText}>Проголосовать</Text>
                  </Pressable>
                </View>
              ) : (
                // Regular buttons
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
              )
            ) : (
              // Show results after selection
              isLargeScale ? (
                // Large scale results
                <View style={styles.sliderResultsContainer}>
                  <View style={styles.sliderResultRow}>
                    <View style={styles.sliderResultItem}>
                      <Text style={styles.sliderResultLabel}>Среднее</Text>
                      <Text style={styles.sliderResultValueText}>50</Text>
                    </View>
                    <View style={styles.sliderResultDivider} />
                    <View style={styles.sliderResultItem}>
                      <Text style={styles.sliderResultLabel}>Ваш голос</Text>
                      <Text style={[styles.sliderResultValueText, styles.sliderResultValueHighlight]}>
                        {options[selectedOption]}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedOption(null)}>
                    <Text style={styles.resetHint}>Нажмите для сброса</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                // Regular results
                options.map((option, index) => {
                  const isSelected = selectedOption === index;
                  // Mock percentage for preview
                  const percentage = isSelected ? 45 : Math.floor(Math.random() * 30 + 15);

                  return (
                    <TouchableOpacity key={index} onPress={() => setSelectedOption(null)}>
                      <View style={styles.resultContainer}>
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
                    </TouchableOpacity>
                  );
                })
              )
            )}
          </View>

          {/* Reset hint - only for non-large-scale */}
          {selectedOption !== null && !isLargeScale && (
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
    paddingBottom: 160,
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
  // Slider styles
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
    zIndex: 100,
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
  sliderResultValueText: {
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
});
