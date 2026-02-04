import { BrandColors } from '@/constants/theme';
import { useFavorites, useRemoveFavorite } from '@/hooks/usePolls';
import { Poll } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FavoriteCardProps {
  poll: Poll;
  onPress: (id: string) => void;
  onRemove: (id: string) => void;
}

function FavoriteCardItem({ poll, onPress, onRemove }: FavoriteCardProps) {
  const imageUrl = poll.imageUrl || poll.options[0]?.imageUrl;

  return (
    <TouchableOpacity
      style={styles.pollCard}
      onPress={() => onPress(poll.id)}
      activeOpacity={0.8}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.pollImage} resizeMode="cover" />
      ) : (
        <View style={[styles.pollImage, styles.pollImagePlaceholder]}>
          <Ionicons name="image-outline" size={32} color={BrandColors.gray} />
        </View>
      )}

      <View style={styles.pollContent}>
        <Text style={styles.pollTitle} numberOfLines={2}>
          {poll.title}
        </Text>

        <View style={styles.pollMeta}>
          <View style={styles.pollStats}>
            <View style={styles.statItem}>
              <Ionicons name="people-outline" size={14} color={BrandColors.grayLight} />
              <Text style={styles.statText}>{poll.totalVotes}</Text>
            </View>
            {poll.creator && (
              <Text style={styles.creatorText}>
                @{poll.creator.username || 'user'}
              </Text>
            )}
          </View>

          <TouchableOpacity onPress={() => onRemove(poll.id)} style={styles.removeButton}>
            <Ionicons name="heart" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function EmptyFavoritesState() {
  return (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="heart-outline" size={64} color={BrandColors.gray} />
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
  const { data: favorites, isLoading, isError, error, refetch, isRefetching } = useFavorites();
  const removeFavoriteMutation = useRemoveFavorite();

  const handlePollPress = (id: string) => {
    router.push(`/poll/${id}?returnTo=favorites` as any);
  };

  const handleRemoveFavorite = (pollId: string) => {
    removeFavoriteMutation.mutate(pollId);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Избранное</Text>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Загрузка...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Избранное</Text>
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={BrandColors.gray} />
          <Text style={styles.errorText}>Ошибка загрузки</Text>
          <Text style={styles.errorSubtext}>
            {error instanceof Error ? error.message : 'Попробуйте позже'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
            <Text style={styles.retryButtonText}>Попробовать снова</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const isEmpty = !favorites || favorites.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Избранное</Text>
        {!isEmpty && (
          <Text style={styles.countBadge}>{favorites.length}</Text>
        )}
      </View>

      {/* Content */}
      {isEmpty ? (
        <EmptyFavoritesState />
      ) : (
        <FlatList
          data={favorites}
          renderItem={({ item }) => (
            <FavoriteCardItem
              poll={item}
              onPress={handlePollPress}
              onRemove={handleRemoveFavorite}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={BrandColors.primary}
              colors={[BrandColors.primary]}
            />
          }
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
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    gap: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.white,
  },
  countBadge: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.primary,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  listContent: {
    padding: 16,
    gap: 12,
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
  retryButton: {
    marginTop: 24,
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
  pollCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  pollImage: {
    width: '100%',
    height: 140,
  },
  pollImagePlaceholder: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pollContent: {
    padding: 14,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 10,
    lineHeight: 22,
  },
  pollMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pollStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: BrandColors.grayLight,
  },
  creatorText: {
    fontSize: 13,
    color: BrandColors.primary,
  },
  removeButton: {
    padding: 8,
  },
});
