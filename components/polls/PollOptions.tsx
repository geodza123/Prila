import { BrandColors } from '@/constants/theme';
import GlassView from '@/components/ui/GlassView';
import { PollOption } from '@/lib/apiTypes';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
          onPress={() => onVote(option.id)}
          activeOpacity={0.75}
          disabled={isVoting}
        >
          <GlassView glowBorder style={styles.voteButton}>
            <Text style={styles.voteButtonText}>{option.text}</Text>
          </GlassView>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  voteButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  voteButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
});
