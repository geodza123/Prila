import FeedHeader from '@/components/FeedHeader';
import FilterModal, { FilterOptions } from '@/components/FilterModal';
import PollCard from '@/components/PollCard';
import PredictionCard from '@/components/PredictionCard';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTour } from '@/contexts/TourContext';
import { useFollowUser, useUnfollowUser } from '@/hooks/useFollows';
import { useAddFavorite, usePolls, useRemoveFavorite, useVote } from '@/hooks/usePolls';
import { Prediction, usePlaceBet, usePredictions, useResolvePrediction } from '@/hooks/usePredictions';
import { Poll, PollFilters } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
  const { activeFeedTab } = useTour();
  const [activeTab, setActiveTab] = useState<'poll' | 'knowledge' | 'predictions' | 'following'>('poll');
  const [filters, setFilters] = useState<PollFilters>({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  // Тур управляет активной вкладкой ленты
  useEffect(() => {
    if (activeFeedTab && activeFeedTab !== activeTab) {
      handleTabChange(activeFeedTab);
    }
  }, [activeFeedTab]);

  // Fetch polls with React Query
  const {
    data: polls,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = usePolls(filters);

  // Все опросы видны в ленте — PollCard сам управляет таймером смены голоса
  const filteredPolls = polls;

  // Predictions
  const {
    data: predictions,
    isLoading: isPredictionsLoading,
    refetch: refetchPredictions,
    isRefetching: isPredictionsRefetching,
  } = usePredictions();
  const placeBetMutation = usePlaceBet();
  const resolveMutation = useResolvePrediction();

  // Mutations
  const voteMutation = useVote();
  const addFavoriteMutation = useAddFavorite();
  const removeFavoriteMutation = useRemoveFavorite();
  const followMutation = useFollowUser();
  const unfollowMutation = useUnfollowUser();

  const handleTabChange = (tab: 'poll' | 'knowledge' | 'predictions' | 'following') => {
    setActiveTab(tab);
    if (tab === 'knowledge') {
      // Факты + загадки объединены через categories[]
      setFilters({ categories: ['didyouknow', 'riddle'], isOfficial: true, type: 'quiz' });
    } else if (tab === 'predictions') {
      // Пари отображаются через отдельный API (не polls)
      setFilters({});
    } else if (tab === 'following') {
      setFilters({ followingOnly: true });
    } else {
      setFilters({});
    }
    setCurrentIndex(0);
    try {
      flatListRef.current?.scrollToIndex({ index: 0, animated: false });
    } catch {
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
    const poll = filteredPolls?.find(p => p.id === pollId);

    if (poll?.isFavorite) {
      removeFavoriteMutation.mutate(pollId);
    } else {
      addFavoriteMutation.mutate(pollId);
    }
  }, [filteredPolls, addFavoriteMutation, removeFavoriteMutation]);

  const handleFollow = useCallback((userId: string) => {
    const poll = filteredPolls?.find(p => p.creator?.id === userId);

    if (poll?.creator?.isFollowing) {
      unfollowMutation.mutate(userId);
    } else {
      followMutation.mutate(userId);
    }
  }, [filteredPolls, followMutation, unfollowMutation]);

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


  const handlePlaceBet = useCallback((predictionId: string, optionId: string, amount: number) => {
    placeBetMutation.mutate(
      { predictionId, optionId, amount },
      {
        onSuccess: () => refetchPredictions(),
        onError: (err: any) => Alert.alert('Ошибка', err.response?.data?.error || err.message || 'Не удалось поставить'),
      }
    );
  }, [placeBetMutation, refetchPredictions]);

  const handleResolvePrediction = useCallback((predictionId: string, winnerOptionId: string) => {
    resolveMutation.mutate(
      { predictionId, winnerOptionId },
      {
        onSuccess: () => refetchPredictions(),
        onError: (err: any) => Alert.alert('Ошибка', err.response?.data?.error || err.message || 'Не удалось резолвить'),
      }
    );
  }, [resolveMutation, refetchPredictions]);

  const renderPollItem = useCallback(({ item, index }: { item: Poll; index: number }) => (
    <PollCard
      poll={item}
      onVote={handleVote}
      onFavorite={handleFavorite}
      onFollow={handleFollow}
      onCreatorPress={handleCreatorPress}
      isVoting={voteMutation.isPending}
      currentUserId={user?.id}
      isFirstCard={index === 0}
    />
  ), [handleVote, handleFavorite, handleFollow, handleCreatorPress, voteMutation.isPending, user?.id]);

  const renderPredictionItem = useCallback(({ item }: { item: Prediction }) => (
    <PredictionCard
      prediction={item}
      onPlaceBet={handlePlaceBet}
      onResolve={handleResolvePrediction}
      currentUserId={user?.id}
      isBetting={placeBetMutation.isPending}
    />
  ), [handlePlaceBet, handleResolvePrediction, user?.id, placeBetMutation.isPending]);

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

  // Пари — отдельная лента (проверяем ДО empty polls, чтобы не рендерить polls FlatList)
  if (activeTab === 'predictions') {
    return (
      <View style={styles.container}>
        <StatusBar style="light" />
        <FeedHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onFilterPress={handleFilterPress}
        />
        {isPredictionsLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color={BrandColors.primary} />
            <Text style={styles.loadingText}>Загрузка пари...</Text>
          </View>
        ) : !predictions || predictions.length === 0 ? (
          <View style={styles.centerContainer}>
            <Ionicons name="trophy-outline" size={64} color={BrandColors.gray} />
            <Text style={styles.emptyText}>Пари пока нет</Text>
            <Text style={styles.emptySubtext}>Создайте первое пари!</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => router.push('/create-prediction' as any)}
            >
              <Ionicons name="add" size={20} color={BrandColors.white} />
              <Text style={styles.retryButtonText}>Создать пари</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            key="predictions-list"
            data={predictions}
            renderItem={renderPredictionItem}
            keyExtractor={(item: Prediction) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 100, paddingHorizontal: 16, gap: 16 }}
            ListFooterComponent={<View style={{ height: 120 }} />}
            refreshControl={
              <RefreshControl
                refreshing={isPredictionsRefetching}
                onRefresh={refetchPredictions}
                tintColor={BrandColors.primary}
                colors={[BrandColors.primary]}
              />
            }
          />
        )}
      </View>
    );
  }

  // Empty state
  if (!filteredPolls || filteredPolls.length === 0) {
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
        key="polls-list"
        ref={flatListRef}
        data={filteredPolls}
        renderItem={renderPollItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews={false}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={3}
        contentContainerStyle={{ paddingTop: 100, paddingHorizontal: 16, gap: 16 }}
        ListFooterComponent={<View style={{ height: 120 }} />}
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
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  errorSubtext: {
    marginTop: 8,
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 13,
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
