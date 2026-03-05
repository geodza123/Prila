import { BrandColors } from '@/constants/theme';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import { Image } from 'expo-image';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PollPreviewProps {
  question: string;
  backgroundImage: string | undefined;
  options: string[];
}

export default function PollPreview({ question, backgroundImage, options }: PollPreviewProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sliderValue, setSliderValue] = useState(50);

  const handleOptionPress = (index: number) => {
    setSelectedOption(index);
  };

  const isScale = useMemo(() => {
    if (options.length < 3) return false;
    return options.every(opt => /^\d+$/.test(opt.trim()));
  }, [options]);

  const scaleRange = useMemo(() => {
    if (!isScale) return { min: 1, max: 100 };
    const values = options.map(opt => parseInt(opt.trim(), 10));
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }, [options, isScale]);

  useEffect(() => {
    if (isScale) {
      const middleValue = Math.round((scaleRange.min + scaleRange.max) / 2);
      setSliderValue(middleValue);
    }
  }, [isScale, scaleRange]);

  const handleSliderVote = () => {
    const roundedValue = Math.round(sliderValue);
    let index = options.findIndex(opt => parseInt(opt.trim(), 10) === roundedValue);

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

  const renderOptions = () => (
    <View style={styles.optionsContainer}>
      {selectedOption === null ? (
        isScale ? (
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
                onValueChange={(val: number) => setSliderValue(Math.round(val))}
                minimumTrackTintColor={BrandColors.primary}
                maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                thumbTintColor={BrandColors.primary}
              />
              <Text style={styles.sliderMinMax}>{scaleRange.max}</Text>
            </View>
            <Pressable
              style={({ pressed }: { pressed: boolean }) => [
                styles.voteSubmitButton,
                pressed && styles.voteSubmitButtonPressed,
              ]}
              onPress={handleSliderVote}
            >
              <Text style={styles.voteSubmitButtonText}>Проголосовать</Text>
            </Pressable>
          </View>
        ) : (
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
        isScale ? (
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
          options.map((option, index) => {
            const isSelected = selectedOption === index;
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
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Фото — хорошо видно */}
      {backgroundImage ? (
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: backgroundImage }}
            style={styles.image}
            contentFit="contain"
            cachePolicy="memory-disk"
            transition={200}
          />
        </View>
      ) : (
        <View style={[styles.imageWrapper, styles.noImagePlaceholder]}>
          <Text style={styles.noImageText}>📷</Text>
        </View>
      )}

      {/* Вопрос и варианты */}
      <View style={styles.contentSection}>
        <Text style={styles.question}>{question}</Text>
        {renderOptions()}
        {selectedOption !== null && !isScale && (
          <Text style={styles.resetHint}>Нажмите на вариант для сброса</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageWrapper: {
    width: SCREEN_WIDTH,
    aspectRatio: 1,
    backgroundColor: '#111',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImagePlaceholder: {
    height: 200,
    backgroundColor: BrandColors.dark,
  },
  noImageText: {
    fontSize: 48,
    opacity: 0.3,
  },
  contentSection: {
    padding: 20,
    paddingBottom: 40,
  },
  question: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'left',
    lineHeight: 30,
    marginBottom: 20,
  },
  optionsContainer: {
    gap: 14,
    marginBottom: 12,
  },
  voteButton: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(139, 92, 246, 0.4)',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 24,
  },
  voteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  resultContainer: {
    marginBottom: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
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
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginLeft: 12,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 4,
  },
  selectedProgressBar: {
    backgroundColor: BrandColors.primary,
  },
  resetHint: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.4)',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 8,
  },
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
    fontSize: 13,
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
    fontSize: 22,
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
