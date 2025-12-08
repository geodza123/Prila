import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';

interface PollOptionsProps {
  options: PollOption[];
  isVoting: boolean;
  onVote: (optionId: string) => void;
}

export default function PollOptions({ options, isVoting, onVote }: PollOptionsProps) {
  return (
    <View style={styles.container}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.id}
          style={styles.voteButton}
          onPress={() => onVote(option.id)}
          activeOpacity={0.8}
          disabled={isVoting}
        >
          {option.imageUrl && (
            <Image source={{ uri: option.imageUrl }} style={styles.optionImage} resizeMode="cover" />
          )}
          <View style={styles.voteButtonContent}>
            <Text style={styles.voteButtonText}>{option.text}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  voteButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionImage: {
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
});
