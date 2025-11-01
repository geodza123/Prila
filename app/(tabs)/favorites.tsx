import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import MyPollCard from '@/components/MyPollCard';
import { BrandColors } from '@/constants/theme';

// Mock data - избранные опросы
const MOCK_FAVORITES = [
  {
    id: '1',
    question: 'Какой цвет дисков лучше?',
    image: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400',
    status: 'active' as const,
    votes: 152,
  },
  {
    id: '3',
    question: 'Куда бы вы хотели поехать в отпуск?',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
    status: 'completed' as const,
    votes: 234,
  },
];

function EmptyFavoritesState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <IconSymbol size={64} name="star" color={BrandColors.gray} />
      </View>

      <Text style={styles.emptyTitle}>Нет избранных опросов</Text>

      <Text style={styles.emptyDescription}>
        Нажмите на сердечко в ленте, чтобы добавить опрос в избранное
      </Text>
    </View>
  );
}

export default function FavoritesScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState(MOCK_FAVORITES);

  const handlePollPress = (id: string) => {
    router.push(`/poll-results/${id}`);
  };

  const isEmpty = favorites.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Избранное</Text>
      </View>

      {/* Content */}
      {isEmpty ? (
        <EmptyFavoritesState />
      ) : (
        <FlatList
          data={favorites}
          renderItem={({ item }) => (
            <MyPollCard
              id={item.id}
              question={item.question}
              image={item.image}
              status={item.status}
              votes={item.votes}
              onPress={handlePollPress}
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.white,
  },
  listContent: {
    padding: 20,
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
  },
});
