import React, { useState, useRef } from 'react';
import { View, StyleSheet, FlatList, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import PollCard from '@/components/PollCard';
import FeedHeader from '@/components/FeedHeader';
import FilterModal, { FilterOptions } from '@/components/FilterModal';
import { Poll } from '@/types/poll';
import { BrandColors } from '@/constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Mock data for development
const MOCK_POLLS: Poll[] = [
  {
    id: '1',
    type: 'poll',
    question: 'Какой цвет дисков лучше?',
    backgroundImage: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=800',
    options: [
      { id: '1a', text: 'Черные', votes: 45 },
      { id: '1b', text: 'Серебристые', votes: 30 },
      { id: '1c', text: 'Золотые', votes: 15 },
      { id: '1d', text: 'Хромированные', votes: 10 },
    ],
    totalVotes: 100,
    hasVoted: false,
    isLiked: false,
    likesCount: 234,
    createdAt: new Date().toISOString(),
    author: {
      id: 'u1',
      username: 'carLover',
    },
  },
  {
    id: '2',
    type: 'poll',
    question: 'Какой стиль интерьера вам нравится больше?',
    backgroundImage: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800',
    options: [
      { id: '2a', text: 'Минимализм', votes: 60 },
      { id: '2b', text: 'Классика', votes: 40 },
      { id: '2c', text: 'Лофт', votes: 50 },
    ],
    totalVotes: 150,
    hasVoted: false,
    isLiked: false,
    likesCount: 567,
    createdAt: new Date().toISOString(),
    author: {
      id: 'u2',
      username: 'designPro',
    },
  },
  {
    id: '3',
    type: 'poll',
    question: 'Куда бы вы хотели поехать в отпуск?',
    backgroundImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    options: [
      { id: '3a', text: 'На море', votes: 80 },
      { id: '3b', text: 'В горы', votes: 40 },
      { id: '3c', text: 'В город', votes: 20 },
    ],
    totalVotes: 140,
    hasVoted: false,
    isLiked: false,
    likesCount: 892,
    createdAt: new Date().toISOString(),
    author: {
      id: 'u3',
      username: 'traveler',
    },
  },
];

const MOCK_QUIZZES: Poll[] = [
  {
    id: 'q1',
    type: 'quiz',
    question: 'В каком году была основана компания Apple?',
    backgroundImage: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
    options: [
      { id: 'q1a', text: '1976', votes: 120, isCorrect: true },
      { id: 'q1b', text: '1980', votes: 45 },
      { id: 'q1c', text: '1984', votes: 30 },
      { id: 'q1d', text: '1990', votes: 15 },
    ],
    totalVotes: 210,
    hasVoted: false,
    isLiked: false,
    likesCount: 456,
    isOfficial: true,
    xpReward: 10,
    createdAt: new Date().toISOString(),
    author: {
      id: 'official',
      username: 'PhotoVote',
    },
  },
  {
    id: 'q2',
    type: 'quiz',
    question: 'Какая планета самая большая в Солнечной системе?',
    backgroundImage: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=800',
    options: [
      { id: 'q2a', text: 'Сатурн', votes: 50 },
      { id: 'q2b', text: 'Юпитер', votes: 180, isCorrect: true },
      { id: 'q2c', text: 'Нептун', votes: 20 },
    ],
    totalVotes: 250,
    hasVoted: false,
    isLiked: false,
    likesCount: 678,
    isOfficial: true,
    xpReward: 10,
    createdAt: new Date().toISOString(),
    author: {
      id: 'official',
      username: 'PhotoVote',
    },
  },
  {
    id: 'q3',
    type: 'quiz',
    question: 'Кто написал роман "Война и мир"?',
    backgroundImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800',
    options: [
      { id: 'q3a', text: 'Достоевский', votes: 40 },
      { id: 'q3b', text: 'Толстой', votes: 200, isCorrect: true },
      { id: 'q3c', text: 'Чехов', votes: 30 },
      { id: 'q3d', text: 'Пушкин', votes: 25 },
    ],
    totalVotes: 295,
    hasVoted: false,
    isLiked: false,
    likesCount: 543,
    isOfficial: true,
    xpReward: 10,
    createdAt: new Date().toISOString(),
    author: {
      id: 'official',
      username: 'PhotoVote',
    },
  },
];

export default function FeedScreen() {
  const [activeTab, setActiveTab] = useState<'poll' | 'quiz'>('poll');
  const [polls, setPolls] = useState<Poll[]>(MOCK_POLLS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const handleTabChange = (tab: 'poll' | 'quiz') => {
    setActiveTab(tab);
    // Switch content based on tab
    const newContent = tab === 'poll' ? MOCK_POLLS : MOCK_QUIZZES;
    setPolls(newContent);
    setCurrentIndex(0);
    // Scroll to top
    flatListRef.current?.scrollToIndex({ index: 0, animated: false });
  };

  const handleFilterPress = () => {
    setShowFilterModal(true);
  };

  const handleApplyFilters = (filters: FilterOptions) => {
    // TODO: Apply filters to polls
    console.log('Filters applied:', filters);
    // Here you would filter the polls based on the selected filters
  };

  const handleVote = (pollId: string, optionId: string) => {
    // TODO: Send API request to vote
    console.log('Vote:', pollId, optionId);

    // Update local state
    setPolls((prevPolls) =>
      prevPolls.map((poll) => {
        if (poll.id === pollId) {
          return {
            ...poll,
            hasVoted: true,
            userVotedOptionId: optionId,
            options: poll.options.map((option) =>
              option.id === optionId
                ? { ...option, votes: option.votes + 1 }
                : option
            ),
            totalVotes: poll.totalVotes + 1,
          };
        }
        return poll;
      })
    );
  };

  const handleLike = (pollId: string) => {
    // TODO: Send API request to like
    console.log('Like:', pollId);

    // Update local state
    setPolls((prevPolls) =>
      prevPolls.map((poll) => {
        if (poll.id === pollId) {
          return {
            ...poll,
            isLiked: !poll.isLiked,
            likesCount: poll.isLiked ? poll.likesCount - 1 : poll.likesCount + 1,
          };
        }
        return poll;
      })
    );
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Feed Header */}
      <FeedHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onFilterPress={handleFilterPress}
      />

      {/* Vertical Feed */}
      <FlatList
        ref={flatListRef}
        data={polls}
        renderItem={({ item }) => (
          <PollCard poll={item} onVote={handleVote} onLike={handleLike} />
        )}
        keyExtractor={(item) => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews
        maxToRenderPerBatch={2}
        windowSize={3}
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApply={handleApplyFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
});
