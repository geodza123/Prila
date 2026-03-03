import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useFollowUser, useUnfollowUser } from '@/hooks/useFollows';
import { useUserPolls, useUserProfile } from '@/hooks/useUsers';
import { api } from '@/lib/api';
import { Poll } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'polls' | 'info'>('polls');

  const { data: profile, isLoading: profileLoading, error: profileError } = useUserProfile(id || '');
  const { data: polls, isLoading: pollsLoading } = useUserPolls(id || '');
  const followMutation = useFollowUser();
  const unfollowMutation = useUnfollowUser();

  const isOwnProfile = currentUser?.id === id;

  const handleFollow = () => {
    if (!profile) return;
    if (profile.isFollowing) {
      unfollowMutation.mutate(profile.id);
    } else {
      followMutation.mutate(profile.id);
    }
  };

  const getInitials = () => {
    if (profile?.username) {
      return profile.username.charAt(0).toUpperCase();
    }
    if (profile?.email) {
      return profile.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getDisplayName = () => {
    return profile?.username || profile?.email?.split('@')[0] || 'Пользователь';
  };

  const renderPollItem = ({ item }: { item: Poll }) => (
    <TouchableOpacity
      style={styles.pollCard}
      onPress={() => router.push(`/poll/${item.id}?returnTo=user-profile&userId=${id}`)}
      activeOpacity={0.7}
    >
      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.pollImage} />
      )}
      <View style={styles.pollContent}>
        <Text style={styles.pollTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.pollMeta}>
          <View style={styles.pollStat}>
            <Ionicons name="bar-chart-outline" size={14} color={BrandColors.grayLight} />
            <Text style={styles.pollStatText}>{item.totalVotes} голосов</Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (profileLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={BrandColors.primary} />
          <Text style={styles.loadingText}>Загрузка профиля...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (profileError || !profile) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.dismiss()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={BrandColors.gray} />
          <Text style={styles.errorText}>Пользователь не найден</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.dismiss()}>
            <Text style={styles.retryButtonText}>Назад</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.dismiss()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={BrandColors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Профиль</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Info */}
        <View style={styles.profileSection}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            {profile.avatar ? (
              <Image source={{ uri: profile.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{getInitials()}</Text>
              </View>
            )}
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>{profile.level}</Text>
            </View>
          </View>

          {/* Name & XP */}
          <Text style={styles.displayName}>{getDisplayName()}</Text>
          <View style={styles.xpContainer}>
            <Ionicons name="star" size={16} color={BrandColors.primary} />
            <Text style={styles.xpText}>{profile.xp} XP</Text>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.polls}</Text>
              <Text style={styles.statLabel}>Опросов</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.followers}</Text>
              <Text style={styles.statLabel}>Подписчиков</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{profile.stats.following}</Text>
              <Text style={styles.statLabel}>Подписки</Text>
            </View>
          </View>

          {/* Follow Button */}
          {!isOwnProfile && (
            <TouchableOpacity
              style={[
                styles.followButton,
                profile.isFollowing && styles.followingButton,
              ]}
              onPress={handleFollow}
              disabled={followMutation.isPending || unfollowMutation.isPending}
              activeOpacity={0.7}
            >
              {(followMutation.isPending || unfollowMutation.isPending) ? (
                <ActivityIndicator size="small" color={BrandColors.white} />
              ) : (
                <>
                  <Ionicons
                    name={profile.isFollowing ? 'checkmark' : 'person-add'}
                    size={18}
                    color={profile.isFollowing ? BrandColors.grayLight : BrandColors.white}
                  />
                  <Text style={[
                    styles.followButtonText,
                    profile.isFollowing && styles.followingButtonText,
                  ]}>
                    {profile.isFollowing ? 'Подписан' : 'Подписаться'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Кнопка «Написать» — видна подписчикам если автор разрешил */}
          {currentUser?.id !== id && profile.isFollowing && profile.allowMessages && (
            <TouchableOpacity
              style={styles.messageButton}
              onPress={async () => {
                try {
                  const conv = await api.createConversation(profile.id);
                  router.push(`/chat/${conv.id}`);
                } catch (error) {
                  console.error('Failed to create conversation:', error);
                }
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="chatbubble-outline" size={18} color={BrandColors.white} />
              <Text style={styles.messageButtonText}>Написать</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'polls' && styles.activeTab]}
            onPress={() => setActiveTab('polls')}
          >
            <Ionicons
              name="grid-outline"
              size={20}
              color={activeTab === 'polls' ? BrandColors.primary : BrandColors.gray}
            />
            <Text style={[styles.tabText, activeTab === 'polls' && styles.activeTabText]}>
              Опросы
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'info' && styles.activeTab]}
            onPress={() => setActiveTab('info')}
          >
            <Ionicons
              name="information-circle-outline"
              size={20}
              color={activeTab === 'info' ? BrandColors.primary : BrandColors.gray}
            />
            <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
              Инфо
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === 'polls' ? (
          <View style={styles.pollsContainer}>
            {pollsLoading ? (
              <ActivityIndicator size="large" color={BrandColors.primary} style={styles.pollsLoading} />
            ) : polls && polls.length > 0 ? (
              polls.map((poll) => (
                <View key={poll.id}>
                  {renderPollItem({ item: poll })}
                </View>
              ))
            ) : (
              <View style={styles.emptyPolls}>
                <Ionicons name="images-outline" size={48} color={BrandColors.gray} />
                <Text style={styles.emptyText}>Опросов пока нет</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.infoContainer}>
            {profile.gender && (
              <View style={styles.infoRow}>
                <Ionicons name="person-outline" size={20} color={BrandColors.gray} />
                <Text style={styles.infoLabel}>Пол</Text>
                <Text style={styles.infoValue}>
                  {profile.gender === 'male' ? 'Мужской' : 'Женский'}
                </Text>
              </View>
            )}
            {profile.birthDate && (
              <View style={styles.infoRow}>
                <Ionicons name="gift-outline" size={20} color={BrandColors.gray} />
                <Text style={styles.infoLabel}>Возраст</Text>
                <Text style={styles.infoValue}>
                  {Math.floor((Date.now() - new Date(profile.birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000))} лет
                </Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color={BrandColors.gray} />
              <Text style={styles.infoLabel}>Дата регистрации</Text>
              <Text style={styles.infoValue}>
                {new Date(profile.createdAt).toLocaleDateString('ru-RU')}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="thumbs-up-outline" size={20} color={BrandColors.gray} />
              <Text style={styles.infoLabel}>Голосов получено</Text>
              <Text style={styles.infoValue}>{profile.stats.votesReceived}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="hand-left-outline" size={20} color={BrandColors.gray} />
              <Text style={styles.infoLabel}>Голосов отдано</Text>
              <Text style={styles.infoValue}>{profile.stats.votesGiven}</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: BrandColors.grayLight,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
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
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerRight: {
    width: 40,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '700',
    color: BrandColors.white,
  },
  levelBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: BrandColors.dark,
    borderWidth: 2,
    borderColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  levelText: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandColors.primary,
  },
  displayName: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 8,
  },
  xpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  xpText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: BrandColors.primary,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    minWidth: 160,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: BrandColors.gray,
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  followingButtonText: {
    color: BrandColors.grayLight,
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginTop: 10,
  },
  messageButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: BrandColors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  activeTabText: {
    color: BrandColors.primary,
  },
  pollsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  pollsLoading: {
    marginTop: 40,
  },
  pollCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
  },
  pollImage: {
    width: '100%',
    height: 150,
  },
  pollContent: {
    padding: 16,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 12,
  },
  pollMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pollStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pollStatText: {
    fontSize: 13,
    color: BrandColors.grayLight,
  },
  categoryBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.primary,
    textTransform: 'capitalize',
  },
  emptyPolls: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: BrandColors.gray,
  },
  infoContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoLabel: {
    flex: 1,
    fontSize: 16,
    color: BrandColors.grayLight,
    marginLeft: 12,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
