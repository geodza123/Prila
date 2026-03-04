import GlassView from '@/components/ui/GlassView';
import ProfileAnalytics from '@/components/ProfileAnalytics';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTourMeasurements } from '@/contexts/TourMeasurementsContext';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useRef } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { registerRef } = useTourMeasurements();
  const settingsRef = useRef<View>(null);

  // Fetch profile with statistics
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.getProfile(),
    enabled: !!user, // Only fetch if user is logged in
  });

  // Пороги уровней — синхронизированы с backend/src/utils/xp.ts
  const LEVEL_THRESHOLDS = [0, 100, 300, 650, 1150, 1900, 2900, 4400, 6400, 9400];
  const LEVEL_NAMES: Record<number, string> = {
    1: 'Новичок', 2: 'Активист', 3: 'Знаток', 4: 'Эксперт',
    5: 'Мастер', 6: 'Ас', 7: 'Легенда', 8: 'Титан',
    9: 'Элита', 10: 'Гуру',
  };
  const MAX_LEVEL = LEVEL_THRESHOLDS.length;
  const currentXP = user?.xp || 0;
  const currentLevel = user?.level || 1;
  const xpForCurrentLevel = LEVEL_THRESHOLDS[Math.min(currentLevel - 1, MAX_LEVEL - 1)];
  const isMaxLevel = currentLevel >= MAX_LEVEL;
  const xpForNextLevel = isMaxLevel ? xpForCurrentLevel : LEVEL_THRESHOLDS[currentLevel];
  const xpInCurrentLevel = currentXP - xpForCurrentLevel;
  const xpNeededForNextLevel = xpForNextLevel - xpForCurrentLevel;
  const xpPercentage = isMaxLevel ? 100 : (xpNeededForNextLevel > 0 ? (xpInCurrentLevel / xpNeededForNextLevel) * 100 : 0);
  const levelName = LEVEL_NAMES[currentLevel] || LEVEL_NAMES[1];

  // Get stats from profile data
  const stats = profileData?.stats || {
    pollsCreated: 0,
    votesGiven: 0,
    votesReceived: 0,
    followers: 0,
    following: 0,
  };

  const handleVotingHistory = () => {
    router.push('/voting-history');
  };

  const handleLeaderboards = () => {
    router.push('/leaderboards');
  };

  const handleSettings = () => {
    router.push('/settings');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Выход',
      'Вы уверены, что хотите выйти?',
      [
        {
          text: 'Отмена',
          style: 'cancel',
        },
        {
          text: 'Выйти',
          style: 'destructive',
          onPress: async () => {
            // Just logout - redirect will happen automatically via (tabs)/_layout.tsx
            await logout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Профиль</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* User Info */}
        <View style={styles.userInfoContainer}>
          <View style={styles.avatarRing}>
            {user?.avatar ? (
              <Image
                source={{ uri: user.avatar }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>
                  {user?.hideEmail ? 'А' : (user?.username || 'А')[0].toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.username}>
            {user?.hideEmail ? 'Аноним' : (user?.username || 'Аноним')}
          </Text>
          <Text style={styles.level}>{levelName}</Text>
        </View>

        {/* XP Progress */}
        <View style={styles.xpContainer}>
          <View style={styles.xpHeader}>
            <Text style={styles.xpLevelLabel}>Уровень {currentLevel}</Text>
            <Text style={styles.xpAmountLabel}>{currentXP} XP</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBar, { width: `${Math.min(xpPercentage, 100)}%` }]}>
              <View style={styles.progressBarGlow} />
            </View>
          </View>
          <Text style={styles.xpText}>
            {isMaxLevel
              ? 'Максимальный уровень!'
              : `${xpInCurrentLevel} / ${xpNeededForNextLevel} XP до уровня ${currentLevel + 1}`}
          </Text>
        </View>

        {/* Followers/Following */}
        <GlassView style={styles.followSection}>
          <TouchableOpacity
            style={styles.followCard}
            onPress={() => router.push({ pathname: '/network', params: { initialTab: 'followers' } })}
            activeOpacity={0.7}
          >
            <Text style={styles.followCount}>{stats.followers || 0}</Text>
            <Text style={styles.followLabel}>Подписчики</Text>
          </TouchableOpacity>
          <View style={styles.followDivider} />
          <TouchableOpacity
            style={styles.followCard}
            onPress={() => router.push({ pathname: '/network', params: { initialTab: 'following' } })}
            activeOpacity={0.7}
          >
            <Text style={styles.followCount}>{stats.following || 0}</Text>
            <Text style={styles.followLabel}>Подписки</Text>
          </TouchableOpacity>
        </GlassView>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <GlassView style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.pollsCreated}</Text>
            )}
            <Text style={styles.statLabel}>Создано опросов</Text>
          </GlassView>
          <GlassView style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.votesReceived}</Text>
            )}
            <Text style={styles.statLabel}>Получено голосов</Text>
          </GlassView>
          <GlassView style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.votesGiven}</Text>
            )}
            <Text style={styles.statLabel}>Отдано голосов</Text>
          </GlassView>
        </View>

        {/* Analytics */}
        {profileData?.analytics && (
          <ProfileAnalytics
            categoryBreakdown={profileData.analytics.categoryBreakdown}
            weeklyActivity={profileData.analytics.weeklyActivity}
            bestPoll={profileData.analytics.bestPoll}
            totalVotesGiven={stats.votesGiven}
            totalVotesReceived={stats.votesReceived}
            totalPolls={stats.pollsCreated}
          />
        )}

        {/* Navigation Menu */}
        <GlassView style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleVotingHistory}
            activeOpacity={0.7}
          >
            <View style={styles.menuItemLeft}>
              <IconSymbol size={24} name="list.bullet" color={BrandColors.white} />
              <Text style={styles.menuItemText}>История голосований</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/favorites')}
            activeOpacity={0.7}
          >
            <View style={styles.menuItemLeft}>
              <IconSymbol size={24} name="bookmark.fill" color={BrandColors.white} />
              <Text style={styles.menuItemText}>Избранное</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleLeaderboards}
            activeOpacity={0.7}
          >
            <View style={styles.menuItemLeft}>
              <IconSymbol size={24} name="trophy.fill" color={BrandColors.white} />
              <Text style={styles.menuItemText}>Лидерборды</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            ref={(ref) => {
              if (ref) {
                // @ts-ignore
                settingsRef.current = ref;
                // Регистрируем для spotlight тура
                setTimeout(() => registerRef('settings_menu_item', ref), 400);
              }
            }}
            style={styles.menuItem}
            onPress={handleSettings}
            activeOpacity={0.7}
          >
            <View style={styles.menuItemLeft}>
              <IconSymbol size={24} name="gearshape.fill" color={BrandColors.white} />
              <Text style={styles.menuItemText}>Настройки</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <View style={styles.menuItemLeft}>
              <IconSymbol size={24} name="arrow.right.square" color="#FF453A" />
              <Text style={[styles.menuItemText, { color: '#FF453A' }]}>Выйти</Text>
            </View>
          </TouchableOpacity>
        </GlassView>

        {/* Spacer for Bottom Tab Bar */}
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView >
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
    borderBottomColor: BrandColors.surfaceBorder,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  userInfoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarRing: {
    padding: 6,
    borderRadius: 62,
    borderWidth: 2,
    borderColor: 'rgba(128, 90, 213, 0.4)',
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 24,
    elevation: 12,
    marginBottom: 16,
    backgroundColor: 'rgba(128, 90, 213, 0.1)',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: BrandColors.primaryLight,
    backgroundColor: BrandColors.primary,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: BrandColors.primaryLight,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 40,
    fontWeight: '700',
    color: BrandColors.white,
  },
  username: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  level: {
    fontSize: 16,
    color: BrandColors.primary,
    fontWeight: '600',
  },
  xpContainer: {
    marginBottom: 32,
  },
  xpHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  xpLevelLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  xpAmountLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.white,
  },
  progressBarBg: {
    height: 14,
    backgroundColor: BrandColors.surfaceHover,
    borderRadius: 7,
    overflow: 'hidden',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
  },
  progressBar: {
    height: '100%',
    backgroundColor: BrandColors.primary,
    borderRadius: 7,
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
  progressBarGlow: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 7,
  },
  xpText: {
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  followSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BrandColors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
  },
  followCard: {
    flex: 1,
    alignItems: 'center',
  },
  followCount: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  followLabel: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  followDivider: {
    width: 1,
    height: 40,
    backgroundColor: BrandColors.surfaceBorder,
    marginHorizontal: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: BrandColors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandColors.white,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  menuContainer: {
    backgroundColor: BrandColors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
    overflow: 'hidden',
    marginTop: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  menuDivider: {
    height: 1,
    backgroundColor: BrandColors.surfaceBorder,
    marginHorizontal: 16,
  },
});
