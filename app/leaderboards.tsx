import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { LeaderboardEntry } from '@/lib/apiTypes';

interface LeaderboardCardProps {
  user: LeaderboardEntry;
  isCurrentUser?: boolean;
}

function LeaderboardCard({ user, isCurrentUser }: LeaderboardCardProps) {
  const isTopThree = user.rank <= 3;
  const medalColor =
    user.rank === 1
      ? '#FFD700'
      : user.rank === 2
        ? '#C0C0C0'
        : user.rank === 3
          ? '#CD7F32'
          : undefined;

  // Get display name from username or email
  const displayName = user.username || (user.email ? user.email.split('@')[0] : 'Пользователь');

  return (
    <View
      style={[
        styles.card,
        isTopThree && styles.topThreeCard,
        isCurrentUser && styles.currentUserCard,
      ]}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.positionContainer, isTopThree && { backgroundColor: medalColor }]}>
          <Text style={[styles.position, isTopThree && styles.topThreePosition]}>
            {user.rank}
          </Text>
        </View>
        {user.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={styles.username} numberOfLines={1}>
          {displayName}
        </Text>
      </View>
      <Text style={styles.xp}>{user.xp.toLocaleString()} XP</Text>
    </View>
  );
}

export default function LeaderboardsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  // Fetch leaderboard from API
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.getLeaderboard(),
  });

  // Fetch current user rank
  const { data: rankData } = useQuery({
    queryKey: ['userRank'],
    queryFn: () => api.getRank(),
  });

  const handleBack = () => {
    router.back();
  };

  const isEmpty = !leaderboard || leaderboard.length === 0;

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
        <Text style={styles.headerTitle}>Лидерборды</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
      ) : isEmpty ? (
        <View style={styles.emptyContainer}>
          <IconSymbol size={64} name="trophy.fill" color={BrandColors.gray} />
          <Text style={styles.emptyText}>Пока нет участников</Text>
        </View>
      ) : (
        <FlatList
          data={leaderboard}
          renderItem={({ item }) => (
            <LeaderboardCard user={item} isCurrentUser={item.id === user?.id} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Current User Rank (Pinned) */}
      {user && rankData && (
        <View style={styles.currentUserContainer}>
          <View style={[styles.card, styles.currentUserCard]}>
            <View style={styles.cardLeft}>
              <View style={styles.positionContainer}>
                <Text style={styles.position}>{rankData.rank}</Text>
              </View>
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>
                  {(user.username || user.email?.split('@')[0] || '?').charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.username} numberOfLines={1}>
                {user.username || user.email?.split('@')[0] || 'Вы'}
              </Text>
            </View>
            <Text style={styles.xp}>{(user.xp || 0).toLocaleString()} XP</Text>
          </View>
        </View>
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
  tabsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: BrandColors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  activeTabText: {
    color: BrandColors.white,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  topThreeCard: {
    borderWidth: 2,
  },
  currentUserCard: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderColor: BrandColors.primary,
    borderWidth: 2,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  positionContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  position: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.white,
  },
  topThreePosition: {
    color: BrandColors.dark,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  avatarPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BrandColors.primary,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    color: BrandColors.gray,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    flex: 1,
  },
  xp: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  currentUserContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 24,
    backgroundColor: BrandColors.dark,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
});
