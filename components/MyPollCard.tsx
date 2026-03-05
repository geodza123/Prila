import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

interface MyPollCardProps {
  id: string;
  question: string;
  image: string;
  status: 'active' | 'completed';
  votes: number;
  onPress: (id: string) => void;
}

export default function MyPollCard({
  id,
  question,
  image,
  status,
  votes,
  onPress,
}: MyPollCardProps) {
  const statusText = status === 'active' ? 'Активен' : 'Завершен';
  const statusColor = status === 'active' ? BrandColors.primary : BrandColors.gray;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(id)}
      activeOpacity={0.7}
    >
      {/* Thumbnail */}
      <Image source={{ uri: image }} style={styles.thumbnail} cachePolicy="memory-disk" transition={150} />

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.question} numberOfLines={2}>
          {question}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
          </View>
          <Text style={styles.separator}>•</Text>
          <Text style={styles.votesText}>{votes} голосов</Text>
        </View>
      </View>

      {/* Chevron */}
      <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flex: 1,
    gap: 8,
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  separator: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  votesText: {
    fontSize: 13,
    color: BrandColors.gray,
  },
});
