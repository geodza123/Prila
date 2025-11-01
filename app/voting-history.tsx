import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

// Mock data
const MOCK_VOTING_HISTORY = [
  {
    id: '1',
    question: 'Какой цвет дисков лучше?',
    image: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400',
    userChoice: 'Черные',
    winnerOption: 'Черные',
    winnerPercentage: 78,
  },
  {
    id: '2',
    question: 'Какой стиль интерьера вам нравится больше?',
    image: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=400',
    userChoice: 'Минимализм',
    winnerOption: 'Лофт',
    winnerPercentage: 52,
  },
  {
    id: '3',
    question: 'Куда бы вы хотели поехать в отпуск?',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
    userChoice: 'Море',
    winnerOption: 'Море',
    winnerPercentage: 65,
  },
];

interface VotingHistoryCardProps {
  id: string;
  question: string;
  image: string;
  userChoice: string;
  winnerOption: string;
  winnerPercentage: number;
  onPress: (id: string) => void;
}

function VotingHistoryCard({
  id,
  question,
  image,
  userChoice,
  winnerOption,
  winnerPercentage,
  onPress,
}: VotingHistoryCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(id)}
      activeOpacity={0.7}
    >
      {/* Thumbnail */}
      <Image source={{ uri: image }} style={styles.thumbnail} />

      {/* Content */}
      <View style={styles.cardContent}>
        <Text style={styles.question} numberOfLines={2}>
          {question}
        </Text>
        <View style={styles.choiceContainer}>
          <Text style={styles.choiceLabel}>Ваш выбор:</Text>
          <Text style={styles.choiceValue}>{userChoice}</Text>
        </View>
        <View style={styles.resultContainer}>
          <Text style={styles.resultLabel}>Итоговый результат:</Text>
          <Text style={styles.resultValue}>
            {winnerPercentage}% за "{winnerOption}"
          </Text>
        </View>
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
  const [votingHistory, setVotingHistory] = useState(MOCK_VOTING_HISTORY);

  const handleBack = () => {
    router.back();
  };

  const handleCardPress = (id: string) => {
    router.push(`/poll-results/${id}`);
  };

  const handleGoToFeed = () => {
    router.push('/(tabs)');
  };

  const isEmpty = votingHistory.length === 0;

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
      {isEmpty ? (
        <EmptyHistoryState onGoToFeed={handleGoToFeed} />
      ) : (
        <FlatList
          data={votingHistory}
          renderItem={({ item }) => (
            <VotingHistoryCard
              id={item.id}
              question={item.question}
              image={item.image}
              userChoice={item.userChoice}
              winnerOption={item.winnerOption}
              winnerPercentage={item.winnerPercentage}
              onPress={handleCardPress}
            />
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
