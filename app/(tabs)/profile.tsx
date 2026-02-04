import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  // Fetch profile with statistics
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.getProfile(),
    enabled: !!user, // Only fetch if user is logged in
  });

  // Calculate XP for next level (level 1 starts at 0 XP, level 2 at 100 XP, etc.)
  const currentXP = user?.xp || 0;
  const currentLevel = user?.level || 1;
  const xpForCurrentLevel = (currentLevel - 1) * 100; // Level 1 = 0, Level 2 = 100, etc.
  const xpForNextLevel = currentLevel * 100; // Level 2 = 100, Level 3 = 200, etc.
  const xpInCurrentLevel = currentXP - xpForCurrentLevel;
  const xpNeededForNextLevel = xpForNextLevel - xpForCurrentLevel; // Always 100
  const xpPercentage = xpNeededForNextLevel > 0 ? (xpInCurrentLevel / xpNeededForNextLevel) * 100 : 0;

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
          {user?.avatar ? (
            <Image
              source={{ uri: user.avatar }}
              style={styles.avatar}
            />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarPlaceholderText}>
                {user?.username?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
          )}
          <Text style={styles.username}>
            {user?.username || (user?.email ? user.email.split('@')[0] : 'Пользователь')}
          </Text>
          <Text style={styles.level}>Уровень {user?.level || 1}</Text>
        </View>

        {/* XP Progress */}
        <View style={styles.xpContainer}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBar, { width: `${Math.min(xpPercentage, 100)}%` }]} />
          </View>
          <Text style={styles.xpText}>
            {xpInCurrentLevel} / {xpNeededForNextLevel} XP до следующего уровня
          </Text>
        </View>

        {/* Followers/Following */}
        <View style={styles.followSection}>
          <TouchableOpacity
            style={styles.followCard}
            onPress={() => router.push('/followers' as any)}
            activeOpacity={0.7}
          >
            <Text style={styles.followCount}>{stats.followers || 0}</Text>
            <Text style={styles.followLabel}>Подписчики</Text>
          </TouchableOpacity>
          <View style={styles.followDivider} />
          <TouchableOpacity
            style={styles.followCard}
            onPress={() => router.push('/following' as any)}
            activeOpacity={0.7}
          >
            <Text style={styles.followCount}>{stats.following || 0}</Text>
            <Text style={styles.followLabel}>Подписки</Text>
          </TouchableOpacity>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.pollsCreated}</Text>
            )}
            <Text style={styles.statLabel}>Создано опросов</Text>
          </View>
          <View style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.votesReceived}</Text>
            )}
            <Text style={styles.statLabel}>Получено голосов</Text>
          </View>
          <View style={styles.statCard}>
            {profileLoading ? (
              <ActivityIndicator size="small" color={BrandColors.primary} />
            ) : (
              <Text style={styles.statValue}>{stats.votesGiven}</Text>
            )}
            <Text style={styles.statLabel}>Отдано голосов</Text>
          </View>
        </View>

        {/* Navigation Menu */}
        <View style={styles.menuContainer}>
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
        </View>
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100, // Add padding to prevent content from being hidden behind tab bar
  },
  userInfoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 4,
  },
  level: {
    fontSize: 16,
    color: BrandColors.primary,
    fontWeight: '600',
  },
  xpContainer: {
    marginBottom: 32,
  },
  progressBarBg: {
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: BrandColors.primary,
    borderRadius: 6,
  },
  xpText: {
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  followSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  followCard: {
    flex: 1,
    alignItems: 'center',
  },
  followCount: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 4,
  },
  followLabel: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  followDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  menuContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
});
