import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { Vote } from '@/lib/apiTypes';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface VotingHistoryCardProps {
  vote: Vote;
  onPress: (id: string) => void;
}

function VotingHistoryCard({ vote, onPress }: VotingHistoryCardProps) {
  const { poll, option } = vote;

  // Calculate winner with null safety
  const totalVotes = poll.totalVotes || 1;
  const options = poll.options || [];
  const winnerOption = options.length > 0
    ? options.reduce((a, b) => (a.voteCount || 0) > (b.voteCount || 0) ? a : b)
    : null;
  const winnerPercentage = winnerOption
    ? Math.round(((winnerOption.voteCount || 0) / totalVotes) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(poll.id)}
      activeOpacity={0.7}
    >
      {/* Thumbnail */}
      {poll.imageUrl ? (
        <Image source={{ uri: poll.imageUrl }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
          <IconSymbol size={24} name="photo" color={BrandColors.gray} />
        </View>
      )}

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={styles.question} numberOfLines={2}>
          {poll.title}
        </Text>
        <View style={styles.choiceContainer}>
          <Text style={styles.choiceLabel}>Ваш выбор:</Text>
          <Text style={styles.choiceValue} numberOfLines={1}>{option?.text || '—'}</Text>
        </View>
        {winnerOption && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultLabel}>Лидирует:</Text>
            <Text style={styles.resultValue} numberOfLines={1}>
              {winnerPercentage}% за "{winnerOption?.text || 'Неизвестно'}"
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function EmptyHistoryState({ onGoToFeed }: { onGoToFeed: () => void }) {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <IconSymbol size={64} name="list.bullet" color={BrandColors.gray} />
      </View>

      <Text style={styles.emptyTitle}>Вы еще не голосовали</Text>

      <Text style={styles.emptyDescription}>
        Перейдите в Ленту, чтобы отдать свой первый голос.
      </Text>

      <TouchableOpacity
        style={styles.emptyButton}
        onPress={onGoToFeed}
        activeOpacity={0.8}
      >
        <Text style={styles.emptyButtonText}>Перейти в Ленту</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function VotingHistoryScreen() {
  const router = useRouter();

  // Fetch voting history from API
  const { data: votingHistory, isLoading, isError } = useQuery({
    queryKey: ['votingHistory'],
    queryFn: () => api.getVotingHistory(),
  });

  const handleBack = () => {
    router.back();
  };

  const handleCardPress = (id: string) => {
    router.push(`/poll/${id}?returnTo=voting-history`);
  };

  const handleGoToFeed = () => {
    router.push('/(tabs)');
  };

  const isEmpty = !votingHistory || votingHistory.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <IconSymbol size={24} name="chevron.left" color={BrandColors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>История голосований</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      ) : isEmpty ? (
        <EmptyHistoryState onGoToFeed={handleGoToFeed} />
      ) : (
        <FlatList
          data={votingHistory}
          renderItem={({ item }) => (
            <VotingHistoryCard vote={item} onPress={handleCardPress} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerRight: {
    width: 40,
  },
  listContent: {
    padding: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  thumbnailPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    lineHeight: 22,
    marginBottom: 4,
  },
  choiceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  choiceLabel: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  choiceValue: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.primary,
    flexShrink: 1,
  },
  resultContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultLabel: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  resultValue: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
    flexShrink: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    marginBottom: 24,
    opacity: 0.6,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: 15,
    color: BrandColors.gray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  emptyButton: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
