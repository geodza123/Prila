import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import MyPollCard from '@/components/MyPollCard';
import EmptyState from '@/components/EmptyState';
import { BrandColors } from '@/constants/theme';

// Mock data
const MOCK_POLLS = [
  {
    id: '1',
    question: 'Какой цвет дисков лучше?',
    image: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400',
    status: 'active' as const,
    votes: 152,
  },
  {
    id: '2',
    question: 'Какой стиль интерьера вам нравится больше?',
    image: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=400',
    status: 'active' as const,
    votes: 89,
  },
  {
    id: '3',
    question: 'Куда бы вы хотели поехать в отпуск?',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
    status: 'completed' as const,
    votes: 234,
  },
];

export default function MyPollsScreen() {
  const router = useRouter();
  const [polls, setPolls] = useState(MOCK_POLLS);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const handlePollPress = (id: string) => {
    router.push(`/poll-results/${id}`);
  };

  const handleCreatePress = () => {
    router.push('/create/select-category');
  };

  const handleFilterPress = () => {
    setShowFilterModal(true);
    // TODO: Show filter/sort modal
    console.log('Filter pressed');
  };

  const isEmpty = polls.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мои опросы</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={handleFilterPress}
          activeOpacity={0.7}
        >
          <IconSymbol size={24} name="slider.horizontal.3" color={BrandColors.white} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isEmpty ? (
        <EmptyState onCreatePress={handleCreatePress} />
      ) : (
        <FlatList
          data={polls}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  filterButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 20,
  },
});
