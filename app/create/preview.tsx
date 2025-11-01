import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import PollPreview from '@/components/PollPreview';
import SuccessModal from '@/components/SuccessModal';
import { BrandColors } from '@/constants/theme';

export default function PreviewScreen() {
  const router = useRouter();
  const [isPublishing, setIsPublishing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handlePublish = async () => {
    setIsPublishing(true);

    // TODO: Send API request to create poll
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    setIsPublishing(false);
    setShowSuccess(true);

    // Auto-close modal after 2.5 seconds and navigate to feed
    setTimeout(() => {
      setShowSuccess(false);
      // Navigate to feed (tabs)
      router.replace('/(tabs)');
    }, 2500);
  };

  // TODO: Get actual data from previous screens
  const mockQuestion = 'Какой цвет дисков лучше?';
  const mockImage = 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=800';
  const mockOptions = ['Черные', 'Серебристые', 'Золотые', 'Хромированные'];

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Poll Preview - Full Screen */}
      <View style={styles.previewContainer}>
        <PollPreview
          question={mockQuestion}
          backgroundImage={mockImage}
          options={mockOptions}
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
      <SafeAreaView style={styles.footerOverlay} edges={['bottom']}>
        <View style={styles.footer}>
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

      {/* Success Modal */}
      <SuccessModal visible={showSuccess} />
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
    fontSize: 12,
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
