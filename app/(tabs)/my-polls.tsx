import EmptyState from '@/components/EmptyState';
import { BrandColors } from '@/constants/theme';
import { useDeletePoll, useMyPolls } from '@/hooks/usePolls';
import { Poll } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PollCardProps {
  poll: Poll;
  onPress: (id: string) => void;
  onDelete: (id: string) => void;
}

function MyPollCardItem({ poll, onPress, onDelete }: PollCardProps) {
  const handleDelete = () => {
    Alert.alert(
      'Удалить опрос',
      'Вы уверены, что хотите удалить этот опрос?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => onDelete(poll.id),
        },
      ]
    );
  };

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
            <View style={[styles.statusBadge, poll.status === 'active' ? styles.statusActive : styles.statusEnded]}>
              <Text style={styles.statusText}>
                {poll.status === 'active' ? 'Активен' : 'Завершён'}
              </Text>
            </View>
          </View>

          <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={18} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function MyPollsScreen() {
  const router = useRouter();
  const { data: polls, isLoading, isError, error, refetch, isRefetching } = useMyPolls();
  const deleteMutation = useDeletePoll();

  const handlePollPress = (id: string) => {
    router.push(`/poll/${id}?returnTo=my-polls` as any);
  };

  const handleCreatePress = () => {
    router.push('/create' as any);
  };

  const handleDeletePoll = (id: string) => {
    deleteMutation.mutate(id, {
      onError: (error) => {
        Alert.alert('Ошибка', error.message || 'Не удалось удалить опрос');
      },
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Мои опросы</Text>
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
          <Text style={styles.headerTitle}>Мои опросы</Text>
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

  const isEmpty = !polls || polls.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мои опросы</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreatePress}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={24} color={BrandColors.white} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      {isEmpty ? (
        <EmptyState onCreatePress={handleCreatePress} />
      ) : (
        <FlatList
          data={polls}
          renderItem={({ item }) => (
            <MyPollCardItem
              poll={item}
              onPress={handlePollPress}
              onDelete={handleDeletePoll}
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
    justifyContent: 'space-between',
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
  createButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusActive: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
  },
  statusEnded: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: BrandColors.white,
  },
  deleteButton: {
    padding: 8,
  },
});
