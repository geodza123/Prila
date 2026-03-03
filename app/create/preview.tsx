import PollPreview from '@/components/PollPreview';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useCreatePoll } from '@/contexts/CreatePollContext';
import { pollKeys } from '@/hooks/usePolls';
import { api } from '@/lib/api';
import { mixpanel } from '@/lib/mixpanel';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PreviewScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { pollData, resetPollData } = useCreatePoll();
  const { refreshUser } = useAuth();

  // Create poll mutation
  const createPollMutation = useMutation({
    mutationFn: async () => {
      let optionsToSend: { text: string; imageUrl?: string }[] = [];

      if (pollData.answerType === 'yesno') {
        optionsToSend = [
          { text: 'Да' },
          { text: 'Нет' },
        ];
      } else if (pollData.answerType === 'scale') {
        for (let i = pollData.scaleFrom; i <= pollData.scaleTo; i++) {
          optionsToSend.push({ text: i.toString() });
        }
      } else {
        optionsToSend = pollData.options
          .filter(opt => opt.text.trim().length > 0)
          .map(opt => ({ text: opt.text }));
      }

      const mainImageUrl = pollData.imageUrl || pollData.carouselImageUrls[0] || undefined;

      return api.createPoll({
        title: pollData.question,
        category: pollData.category || 'other',
        imageUrl: mainImageUrl,
        carouselImages: pollData.carouselImageUrls.length > 0 ? pollData.carouselImageUrls : undefined,
        communityId: pollData.communityId || undefined,
        options: optionsToSend,
        correctOptionIndex: pollData.correctOptionIndex ?? undefined,
      });
    },
    onSuccess: (data) => {
      // Track analytics
      mixpanel.track('Create Poll Completed', {
        category: pollData.category || 'other',
        options_count: data.options?.length || 0,
        type: pollData.answerType,
        communityId: pollData.communityId || null,
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: pollKeys.lists() });
      queryClient.invalidateQueries({ queryKey: ['polls', 'my'] });
      if (pollData.communityId) {
        queryClient.invalidateQueries({ queryKey: ['community-polls', pollData.communityId] });
      }

      // Refresh user to update XP
      refreshUser();

      // Запоминаем данные сообщества до сброса (resetPollData их обнулит)
      const returnToCommunityId = pollData.communityId;
      const returnToCommunityName = pollData.communityName;

      // Reset poll data and navigate
      resetPollData();

      // Очищаем весь стек создания и навигируем в нужное место
      if (returnToCommunityId) {
        router.dismissAll();
        router.replace(`/communities/feed?id=${returnToCommunityId}&name=${encodeURIComponent(returnToCommunityName || '')}` as any);
      } else {
        router.dismissAll();
        router.replace('/(tabs)');
      }
    },
    onError: (error: Error) => {
      Alert.alert(
        'Ошибка',
        error.message || 'Не удалось создать опрос. Попробуйте снова.'
      );
    },
  });

  const handleBack = () => {
    router.back();
  };

  const handlePublish = async () => {
    if (isPublishing) return;

    // Check if background upload is still in progress
    if (pollData.isUploading || (pollData.imageUri && !pollData.imageUrl)) {
      if (pollData.uploadError) {
        Alert.alert('Ошибка загрузки', 'Фото не удалось загрузить. Пожалуйста, вернитесь назад и попробуйте снова.');
        return;
      }

      // Wait for upload to complete
      // We can periodically check or just show a message.
      // For simplicity, let's just let the mutation handle it if we can
      // OR better, block with a loading state until imageUrl is ready
      Alert.alert('Загрузка фото', 'Мы еще загружаем ваше фото. Пожалуйста, подождите секунду...');
      return;
    }

    createPollMutation.mutate();
  };

  // Get preview options based on answer type
  const getPreviewOptions = (): string[] => {
    if (pollData.answerType === 'yesno') {
      return ['Да', 'Нет'];
    }
    if (pollData.answerType === 'scale') {
      const options: string[] = [];
      for (let i = pollData.scaleFrom; i <= pollData.scaleTo; i++) {
        options.push(i.toString());
      }
      return options;
    }
    return pollData.options
      .filter(opt => opt.text.trim().length > 0)
      .map(opt => opt.text);
  };

  const isPublishing = createPollMutation.isPending;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Poll Preview - Full Screen */}
      <View style={styles.previewContainer}>
        <PollPreview
          question={pollData.question || 'Ваш вопрос'}
          backgroundImage={pollData.imageUrl || pollData.imageUri || undefined}
          options={getPreviewOptions()}
        />
      </View>

      {/* Header Overlay */}
      <SafeAreaView style={styles.headerOverlay} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
            disabled={isPublishing}
          >
            <IconSymbol size={24} name="chevron.left" color={BrandColors.white} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Предпросмотр</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.stepText}>Шаг 4/4</Text>
          </View>
        </View>

        {/* Preview Info Banner */}
        <View style={styles.previewInfo}>
          <IconSymbol size={16} name="eye" color={BrandColors.primary} />
          <Text style={styles.previewInfoText}>Предпросмотр</Text>
        </View>
      </SafeAreaView>

      {/* Publish Button Overlay */}
      <SafeAreaView style={styles.footerOverlay} edges={['bottom']} pointerEvents="box-none">
        <View style={styles.footer} pointerEvents="box-none">
          <TouchableOpacity
            style={[styles.publishButton, isPublishing && styles.publishButtonDisabled]}
            onPress={handlePublish}
            disabled={isPublishing}
            activeOpacity={0.8}
          >
            {isPublishing ? (
              <ActivityIndicator color={BrandColors.white} />
            ) : (
              <Text style={styles.publishButtonText}>Опубликовать</Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  previewContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerRight: {
    width: 60,
    alignItems: 'flex-end',
  },
  stepText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  previewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(139, 92, 246, 0.8)',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  previewInfoText: {
    fontSize: 13,
    color: BrandColors.white,
    fontWeight: '600',
  },
  footerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  footer: {
    padding: 20,
    paddingTop: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  publishButton: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  publishButtonDisabled: {
    opacity: 0.6,
  },
  publishButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
