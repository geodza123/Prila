import FeedHeader from '@/components/FeedHeader';
import FilterModal, { FilterOptions } from '@/components/FilterModal';
import PollCard from '@/components/PollCard';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useFollowUser, useUnfollowUser } from '@/hooks/useFollows';
import { useAddFavorite, usePolls, useRemoveFavorite, useVote } from '@/hooks/usePolls';
import { Poll, PollFilters } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function FeedScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'poll' | 'quiz' | 'following'>('poll');
  const [filters, setFilters] = useState<PollFilters>({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Fetch polls with React Query
  const {
    data: polls,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = usePolls(filters);

  // Mutations
  const voteMutation = useVote();
  const addFavoriteMutation = useAddFavorite();
  const removeFavoriteMutation = useRemoveFavorite();
  const followMutation = useFollowUser();
  const unfollowMutation = useUnfollowUser();

  const handleTabChange = (tab: 'poll' | 'quiz' | 'following') => {
    setActiveTab(tab);
    // Update filters based on tab
    if (tab === 'quiz') {
      setFilters({ isOfficial: true });
    } else if (tab === 'following') {
      setFilters({ followingOnly: true });
    } else {
      setFilters({});
    }
    setCurrentIndex(0);
    try {
      flatListRef.current?.scrollToIndex({ index: 0, animated: false });
    } catch {
      // Ignore scroll errors
    }
  };

  const handleFilterPress = () => {
    setShowFilterModal(true);
  };

  const handleApplyFilters = (filterOptions: FilterOptions) => {
    const newFilters: PollFilters = {};

    if (filterOptions.category && filterOptions.category !== 'all') {
      newFilters.category = filterOptions.category;
    }
    if (filterOptions.sort) {
      newFilters.sort = filterOptions.sort;
    }
    if (filterOptions.officialOnly) {
      newFilters.isOfficial = true;
    }

    setFilters(newFilters);
  };

  const handleVote = useCallback((pollId: string, optionId: string) => {
    voteMutation.mutate(
      { pollId, optionId },
      {
        onSuccess: (response) => {
          // Refresh user data to update XP
          refreshUser();
        },
        onError: (error) => {
          console.error('Vote error:', error);
        },
      }
    );
  }, [voteMutation, refreshUser]);

  const handleFavorite = useCallback((pollId: string) => {
    // Find current poll to check if already favorited
    const poll = polls?.find(p => p.id === pollId);

    if (poll?.isFavorite) {
      removeFavoriteMutation.mutate(pollId);
    } else {
      addFavoriteMutation.mutate(pollId);
    }
  }, [polls, addFavoriteMutation, removeFavoriteMutation]);

  const handleFollow = useCallback((userId: string) => {
    // Find poll by creator to check if already following
    const poll = polls?.find(p => p.creator?.id === userId);

    if (poll?.creator?.isFollowing) {
      unfollowMutation.mutate(userId);
    } else {
      followMutation.mutate(userId);
    }
  }, [polls, followMutation, unfollowMutation]);

  const handleCreatorPress = useCallback((userId: string) => {
    router.push(`/user/${userId}`);
  }, [router]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  // Provide layout info to prevent scroll position jumps
  const getItemLayout = useCallback((_: any, index: number) => ({
    length: SCREEN_HEIGHT,
    offset: SCREEN_HEIGHT * index,
    index,
  }), []);

  const renderPollItem = useCallback(({ item }: { item: Poll }) => (
    <PollCard
      poll={item}
      onVote={handleVote}
      onFavorite={handleFavorite}
      onFollow={handleFollow}
      onCreatorPress={handleCreatorPress}
      isVoting={voteMutation.isPending}
      currentUserId={user?.id}
    />
  ), [handleVote, handleFavorite, handleFollow, handleCreatorPress, voteMutation.isPending, user?.id]);

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <FeedHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onFilterPress={handleFilterPress}
        />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Загрузка опросов...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (isError) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <FeedHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onFilterPress={handleFilterPress}
        />
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={BrandColors.gray} />
          <Text style={styles.errorText}>Не удалось загрузить опросы</Text>
          <Text style={styles.errorSubtext}>
            {error instanceof Error ? error.message : 'Проверьте подключение к интернету'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Попробовать снова</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Empty state
  if (!polls || polls.length === 0) {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <FeedHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onFilterPress={handleFilterPress}
        />
        <View style={styles.centerContainer}>
          <Ionicons name="images-outline" size={64} color={BrandColors.gray} />
          <Text style={styles.emptyText}>Опросов пока нет</Text>
          <Text style={styles.emptySubtext}>
            Станьте первым, кто создаст опрос!
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Ionicons name="refresh" size={20} color={BrandColors.white} />
            <Text style={styles.retryButtonText}>Обновить</Text>
          </TouchableOpacity>
        </View>
        <FilterModal
          visible={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          onApply={handleApplyFilters}
        />
      </View>
    );
  }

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
        renderItem={renderPollItem}
        keyExtractor={(item) => item.id}
        getItemLayout={getItemLayout}
        extraData={currentIndex}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews={false}
        maxToRenderPerBatch={2}
        windowSize={3}
        initialNumToRender={2}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={BrandColors.primary}
            colors={[BrandColors.primary]}
          />
        }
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: BrandColors.grayLight,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BrandColors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
