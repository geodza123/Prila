import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

// Mock user data
const MOCK_USER = {
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200',
  username: 'User12345',
  level: 12,
  currentXP: 150,
  nextLevelXP: 400,
  stats: {
    pollsCreated: 42,
    votesReceived: 12856,
    votesGiven: 3102,
  },
};

export default function ProfileScreen() {
  const router = useRouter();

  const handleVotingHistory = () => {
    router.push('/voting-history');
  };

  const handleLeaderboards = () => {
    router.push('/leaderboards');
  };

  const handleSettings = () => {
    router.push('/settings');
  };

  const xpPercentage = (MOCK_USER.currentXP / MOCK_USER.nextLevelXP) * 100;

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
          <Image
            source={{ uri: MOCK_USER.avatar }}
            style={styles.avatar}
            defaultSource={require('@/assets/images/partial-react-logo.png')}
          />
          <Text style={styles.username}>{MOCK_USER.username}</Text>
          <Text style={styles.level}>Уровень {MOCK_USER.level}</Text>
        </View>

        {/* XP Progress */}
        <View style={styles.xpContainer}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBar, { width: `${xpPercentage}%` }]} />
          </View>
          <Text style={styles.xpText}>
            {MOCK_USER.currentXP} / {MOCK_USER.nextLevelXP} XP до следующего уровня
          </Text>
        </View>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{MOCK_USER.stats.pollsCreated}</Text>
            <Text style={styles.statLabel}>Создано опросов</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{MOCK_USER.stats.votesReceived.toLocaleString()}</Text>
            <Text style={styles.statLabel}>Получено голосов</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{MOCK_USER.stats.votesGiven.toLocaleString()}</Text>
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
