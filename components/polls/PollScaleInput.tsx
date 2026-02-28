import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import Slider from '@react-native-community/slider';
import { BrandColors, SharedStyles } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';

interface PollScaleInputProps {
  options: PollOption[];
  sliderValue: number;
  isVoting: boolean;
  isLargeScale: boolean;
  onSliderChange: (value: number) => void;
  onVote: (optionId: string) => void;
  onSliderVote: () => void;
}

export default function PollScaleInput({
  options,
  sliderValue,
  isVoting,
  isLargeScale,
  onSliderChange,
  onVote,
  onSliderVote,
}: PollScaleInputProps) {
  const getScaleRange = () => {
    const values = options.map((opt) => parseInt(opt.text.trim(), 10));
    return {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  };

  const range = getScaleRange();

  if (isLargeScale) {
    // Large scale (1-100) - use slider
    return (
      <View style={styles.sliderContainer}>
        <Text style={styles.sliderValue}>{Math.round(sliderValue)}</Text>
        <View style={styles.sliderWrapper}>
          <Text style={styles.sliderMinMax}>{range.min}</Text>
          <Slider
            style={styles.slider}
            minimumValue={range.min}
            maximumValue={range.max}
            step={1}
            value={sliderValue}
            onValueChange={(val) => onSliderChange(Math.round(val))}
            minimumTrackTintColor={BrandColors.primary}
            maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
            thumbTintColor={BrandColors.primary}
            disabled={isVoting}
          />
          <Text style={styles.sliderMinMax}>{range.max}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.voteSubmitButton,
            isVoting && styles.buttonDisabled,
            pressed && styles.voteSubmitButtonPressed,
          ]}
          onPress={onSliderVote}
          disabled={isVoting}
        >
          <Text style={styles.voteSubmitButtonText}>Проголосовать</Text>
        </Pressable>
      </View>
    );
  }

  // Small scale (1-10) - use grid
  return (
    <View style={styles.scaleContainer}>
      <View style={styles.scaleGrid}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.scaleButton}
            onPress={() => onVote(option.id)}
            activeOpacity={0.7}
            disabled={isVoting}
          >
            <Text style={styles.scaleButtonText}>{option.text}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Slider styles for large scales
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
    ...SharedStyles.neonGlowStrong,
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
  // Grid styles for small scales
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
    ...SharedStyles.neonBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scaleButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
});
