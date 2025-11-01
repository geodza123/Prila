import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

type Period = 'week' | 'month' | 'all_time';

interface LeaderboardUser {
  id: string;
  username: string;
  avatar: string;
  xp: number;
  position: number;
  isCurrentUser?: boolean;
}

// Mock data
const MOCK_LEADERBOARD: Record<Period, LeaderboardUser[]> = {
  week: [
    {
      id: '1',
      username: 'TopUser123',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 15200,
      position: 1,
    },
    {
      id: '2',
      username: 'ProVoter',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
      xp: 14100,
      position: 2,
    },
    {
      id: '3',
      username: 'QuizMaster',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200',
      xp: 13500,
      position: 3,
    },
    {
      id: '4',
      username: 'VotingKing',
      avatar: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=200',
      xp: 12800,
      position: 4,
    },
    {
      id: '5',
      username: 'PollCreator',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200',
      xp: 11900,
      position: 5,
    },
    {
      id: 'current',
      username: 'User12345',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 8450,
      position: 42,
      isCurrentUser: true,
    },
  ],
  month: [
    {
      id: '1',
      username: 'MonthlyChamp',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 45200,
      position: 1,
    },
    {
      id: '2',
      username: 'TopMonthUser',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
      xp: 42100,
      position: 2,
    },
    {
      id: '3',
      username: 'MonthMaster',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200',
      xp: 39500,
      position: 3,
    },
    {
      id: 'current',
      username: 'User12345',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 18450,
      position: 28,
      isCurrentUser: true,
    },
  ],
  all_time: [
    {
      id: '1',
      username: 'LegendaryUser',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 150200,
      position: 1,
    },
    {
      id: '2',
      username: 'AllTimeHero',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200',
      xp: 142100,
      position: 2,
    },
    {
      id: '3',
      username: 'EternalChamp',
      avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200',
      xp: 135500,
      position: 3,
    },
    {
      id: 'current',
      username: 'User12345',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
      xp: 28450,
      position: 156,
      isCurrentUser: true,
    },
  ],
};

interface LeaderboardCardProps {
  user: LeaderboardUser;
}

function LeaderboardCard({ user }: LeaderboardCardProps) {
  const isTopThree = user.position <= 3;
  const medalColor =
    user.position === 1
      ? '#FFD700'
      : user.position === 2
        ? '#C0C0C0'
        : user.position === 3
          ? '#CD7F32'
          : undefined;

  return (
    <View
      style={[
        styles.card,
        isTopThree && styles.topThreeCard,
        user.isCurrentUser && styles.currentUserCard,
      ]}
    >
      <View style={styles.cardLeft}>
        <View style={[styles.positionContainer, isTopThree && { backgroundColor: medalColor }]}>
          <Text style={[styles.position, isTopThree && styles.topThreePosition]}>
            {user.position}
          </Text>
        </View>
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        <Text style={styles.username} numberOfLines={1}>
          {user.username}
        </Text>
      </View>
      <Text style={styles.xp}>{user.xp.toLocaleString()} XP</Text>
    </View>
  );
}

export default function LeaderboardsScreen() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('week');

  const handleBack = () => {
    router.back();
  };

  const currentLeaderboard = MOCK_LEADERBOARD[selectedPeriod];
  const currentUser = currentLeaderboard.find((u) => u.isCurrentUser);
  const topUsers = currentLeaderboard.filter((u) => !u.isCurrentUser);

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

      {/* Period Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, selectedPeriod === 'week' && styles.activeTab]}
          onPress={() => setSelectedPeriod('week')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, selectedPeriod === 'week' && styles.activeTabText]}>
            Неделя
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedPeriod === 'month' && styles.activeTab]}
          onPress={() => setSelectedPeriod('month')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, selectedPeriod === 'month' && styles.activeTabText]}>
            Месяц
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, selectedPeriod === 'all_time' && styles.activeTab]}
          onPress={() => setSelectedPeriod('all_time')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, selectedPeriod === 'all_time' && styles.activeTabText]}>
            Все время
          </Text>
        </TouchableOpacity>
      </View>

      {/* Leaderboard List */}
      <FlatList
        data={topUsers}
        renderItem={({ item }) => <LeaderboardCard user={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Current User Card (Pinned) */}
      {currentUser && (
        <View style={styles.currentUserContainer}>
          <LeaderboardCard user={currentUser} />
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
    fontSize: 14,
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
    fontSize: 14,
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
