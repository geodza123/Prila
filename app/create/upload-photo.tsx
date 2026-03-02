import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useCreatePoll } from '@/contexts/CreatePollContext';
import { api } from '@/lib/api';
import { ImageEditor } from 'expo-dynamic-image-crop';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState, useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';

interface CroppedImageData {
  uri: string;
  width: number;
  height: number;
}

export default function UploadPhotoScreen() {
  const router = useRouter();
  const { communityId, communityName } = useLocalSearchParams<{ communityId?: string; communityName?: string }>();
  const { pollData, setImageUri, setImageUrl, setCarouselImageUris, setCarouselImageUrls, setIsUploading, setUploadError, setCommunity, setCategory } = useCreatePoll();
  const [isLoading, setIsLoading] = useState(false);
  const uploadAbortedRef = React.useRef(false);

  // Сброс зависшего состояния при возврате на экран
  useFocusEffect(
    useCallback(() => {
      // Если загрузка «висит» но uploadAbortedRef уже true — значит она была отменена
      if (pollData.isUploading && uploadAbortedRef.current) {
        setIsUploading(false);
      }
      // Если нет фото но есть ошибка — убрать ошибку
      if (!pollData.imageUri && pollData.uploadError) {
        setUploadError(null);
      }
    }, [pollData.isUploading, pollData.imageUri, pollData.uploadError])
  );

  // При создании из сообщества — автоматически назначить community и категорию
  React.useEffect(() => {
    if (communityId) {
      setCommunity(communityId, communityName || null);
      if (!pollData.category) setCategory('other');
    }
  }, [communityId]);

  // Debounce state to prevent double-clicks
  const [lastClickTime, setLastClickTime] = useState(0);
  const DEBOUNCE_TIME = 1000; // 1 second

  // Image editor state
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [isEditorVisible, setIsEditorVisible] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{ width: number, height: number } | null>(null);

  const handleBack = () => {
    if (pollData.isUploading) {
      Alert.alert(
        'Прервать загрузку?',
        'Фото еще загружается. Вы уверены, что хотите прервать?',
        [
          { text: 'Продолжить загрузку', style: 'cancel' },
          {
            text: 'Прервать',
            style: 'destructive',
            onPress: () => {
              handleCancelUpload();
              router.back();
            },
          },
        ]
      );
    } else {
      router.back();
    }
  };

  const handleCancelUpload = () => {
    uploadAbortedRef.current = true;
    setIsUploading(false);
    setIsLoading(false);
    setUploadError(null);
    setImageUri(null);
    setImageUrl(null);
  };

  /**
   * Compress image to reduce file size before upload
   */
  const compressImage = async (uri: string): Promise<string> => {
    try {
      console.log('[Compression] Starting compression for:', uri);
      const manipResult = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }], // Max width 1200px, maintains aspect ratio
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log('[Compression] Compressed image:', manipResult.uri);
      return manipResult.uri;
    } catch (error) {
      console.error('[Compression] Error:', error);
      // Return original URI if compression fails
      return uri;
    }
  };

  const uploadImageToS3 = async (uri: string): Promise<string> => {
    console.log('[Upload] Starting upload, uri:', uri);
    // Background upload doesn't set isUploading here because it was set in start of processInBackground
    try {
      const filename = `poll-${Date.now()}.jpg`;
      console.log('[Upload] Calling api.uploadImageViaProxy...');
      const result = await api.uploadImageViaProxy(uri, filename);
      console.log('[Upload] Success:', result);

      if (uploadAbortedRef.current) {
        throw new Error('Upload cancelled');
      }
      return result.publicUrl;
    } catch (error) {
      console.error('[Upload] Error:', error);
      throw error;
    }
  };

  /**
   * Resize image for editor performance
   * Resizes to max width 1080px to prevent editor lag
   */
  const resizeForEditor = async (uri: string): Promise<string> => {
    try {
      console.log('[Resize] Resizing for editor:', uri);
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1080 } }],
        { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
      );
      console.log('[Resize] Success:', result.uri);
      return result.uri;
    } catch (error) {
      console.error('[Resize] Error:', error);
      return uri; // Return original if resize fails
    }
  };

  /**
   * Handle cropped image from editor
   */
  const handleEditingComplete = async (croppedData: CroppedImageData) => {
    setIsEditorVisible(false);
    setSelectedImageUri(null);
    setUploadError(null);
    setImageDimensions({ width: croppedData.width, height: croppedData.height });

    // Одиночное фото (камера/редактор) → сохраняем как первое в карусели
    setImageUri(croppedData.uri);
    setCarouselImageUris([croppedData.uri]);

    router.push('/create/poll-details');

    const processInBackground = async () => {
      try {
        setIsUploading(true);
        uploadAbortedRef.current = false;
        const compressedUri = await compressImage(croppedData.uri);
        setImageUri(compressedUri);
        setCarouselImageUris([compressedUri]);
        const uploadedUrl = await uploadImageToS3(compressedUri);
        setImageUrl(uploadedUrl);
        setCarouselImageUrls([uploadedUrl]);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Не удалось загрузить фото';
        setUploadError(errorMessage);
      } finally {
        setIsUploading(false);
      }
    };
    processInBackground();
  };

  const handleRetryUpload = async () => {
    if (!pollData.imageUri) return;

    setUploadError(null);
    try {
      const uploadedUrl = await uploadImageToS3(pollData.imageUri);
      setImageUrl(uploadedUrl);
      router.push('/create/poll-details');
    } catch (error) {
      console.error('Error retrying upload:', error);
      const errorMessage = error instanceof Error ? error.message : 'Не удалось загрузить фото';
      setUploadError(errorMessage);
    }
  };

  /**
   * Handle editor cancel
   */
  const handleEditingCancel = () => {
    setIsEditorVisible(false);
    setSelectedImageUri(null);
  };

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Нужно разрешение', 'Пожалуйста, разрешите доступ к галерее в настройках');
        return;
      }
      setIsLoading(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: 4,
        quality: 0.8,
      });

      setIsLoading(false);

      if (!result.canceled && result.assets.length > 0) {
        const uris = result.assets.map(asset => asset.uri);

        // Первое фото — основное (для карточки без карусели)
        setImageUri(uris[0]);
        setCarouselImageUris(uris);

        router.push('/create/poll-details');

        // Фоновая компрессия и загрузка
        const processInBackground = async () => {
          try {
            setIsUploading(true);
            uploadAbortedRef.current = false;

            const compressedUris: string[] = [];
            const uploadedUrls: string[] = [];

            for (const uri of uris) {
              if (uploadAbortedRef.current) throw new Error('Upload cancelled');
              const compressed = await compressImage(uri);
              compressedUris.push(compressed);
            }

            setCarouselImageUris(compressedUris);
            setImageUri(compressedUris[0]);

            for (const uri of compressedUris) {
              if (uploadAbortedRef.current) throw new Error('Upload cancelled');
              const url = await uploadImageToS3(uri);
              uploadedUrls.push(url);
            }

            setImageUrl(uploadedUrls[0]);
            setCarouselImageUrls(uploadedUrls);
          } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Не удалось загрузить фото';
            setUploadError(errorMessage);
          } finally {
            setIsUploading(false);
          }
        };
        processInBackground();
      }
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Ошибка', 'Не удалось загрузить фото');
    }
  };

  const handleTakePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Нужно разрешение',
          'Пожалуйста, разрешите доступ к камере в настройках'
        );
        return;
      }

      setIsLoading(true);

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.8,
      });

      setIsLoading(false);

      if (!result.canceled && result.assets[0]) {
        handleEditingComplete({
          uri: result.assets[0].uri,
          width: result.assets[0].width,
          height: result.assets[0].height,
        });
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error taking photo:', error);
      Alert.alert('Ошибка', 'Не удалось сделать снимок');
    }
  };

  // Debounced wrappers
  const handlePickImageDebounced = async () => {
    const now = Date.now();
    if (now - lastClickTime < DEBOUNCE_TIME) {
      console.log('[Debounce] Ignoring rapid click on gallery');
      return;
    }
    setLastClickTime(now);
    await handlePickImage();
  };

  const handleTakePhotoDebounced = async () => {
    const now = Date.now();
    if (now - lastClickTime < DEBOUNCE_TIME) {
      console.log('[Debounce] Ignoring rapid click on camera');
      return;
    }
    setLastClickTime(now);
    await handleTakePhoto();
  };

  // Calculate dynamic image style based on aspect ratio
  const getImageStyle = () => {
    if (!imageDimensions) return styles.previewImage;

    const containerWidth = 400; // Approximate container width
    const aspectRatio = imageDimensions.width / imageDimensions.height;
    const maxHeight = 400;
    const minHeight = 200;

    // Calculate height maintaining aspect ratio
    let calculatedHeight = containerWidth / aspectRatio;
    calculatedHeight = Math.max(minHeight, Math.min(maxHeight, calculatedHeight));

    return {
      height: calculatedHeight,
      borderRadius: 16,
      alignSelf: 'center' as const,
      aspectRatio: aspectRatio,
    };
  };

  const isProcessing = isLoading || pollData.isUploading;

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
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Загрузите фото</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.stepText}>Шаг 2/4</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Покажите, о чём речь</Text>

        {/* Preview or Dropzone */}
        {pollData.imageUri ? (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: pollData.imageUri }}
              style={getImageStyle()}
              resizeMode="contain"
            />
            {pollData.isUploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="large" color={BrandColors.white} />
                <Text style={styles.uploadingText}>Загрузка...</Text>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancelUpload}
                  activeOpacity={0.7}
                >
                  <Text style={styles.cancelButtonText}>Отмена</Text>
                </TouchableOpacity>
              </View>
            )}
            {!pollData.isUploading && (
              <View style={styles.previewActions}>
                <TouchableOpacity
                  style={[styles.replaceButton, styles.replaceGalleryButton, isProcessing && styles.buttonDisabled]}
                  onPress={handlePickImageDebounced}
                  activeOpacity={0.8}
                  disabled={isProcessing}
                >
                  <IconSymbol size={20} name="photo" color={BrandColors.white} />
                  <Text style={styles.replaceButtonText}>Выбрать другое</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.replaceButton, styles.replaceCameraButton, isProcessing && styles.buttonDisabled]}
                  onPress={handleTakePhotoDebounced}
                  activeOpacity={0.8}
                  disabled={isProcessing}
                >
                  <IconSymbol size={20} name="camera" color={BrandColors.white} />
                  <Text style={styles.replaceButtonText}>Снять фото</Text>
                </TouchableOpacity>
              </View>
            )}
            {/* Кнопка «Далее» — видна когда фото уже выбрано (например, при возврате на этот экран) */}
            {!pollData.isUploading && (
              <TouchableOpacity
                style={styles.continueButton}
                onPress={() => router.push('/create/poll-details')}
                activeOpacity={0.8}
              >
                <Text style={styles.continueButtonText}>Далее</Text>
                <IconSymbol size={20} name="chevron.right" color={BrandColors.white} />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={styles.dropzone}
            onPress={handlePickImageDebounced}
            activeOpacity={0.8}
            disabled={isProcessing}
          >
            <View style={styles.dropzoneContent}>
              {isLoading ? (
                <ActivityIndicator size="large" color={BrandColors.gray} />
              ) : (
                <IconSymbol size={48} name="icloud.and.arrow.up" color={BrandColors.gray} />
              )}
              <Text style={styles.dropzoneText}>
                {isLoading ? 'Загрузка...' : 'Нажмите, чтобы загрузить фото'}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Error Message with Retry */}
        {pollData.uploadError && (
          <View style={styles.errorContainer}>
            <View style={styles.errorContent}>
              <IconSymbol size={20} name="exclamationmark.triangle.fill" color={BrandColors.error} />
              <Text style={styles.errorText}>{pollData.uploadError}</Text>
            </View>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={handleRetryUpload}
              activeOpacity={0.8}
              disabled={pollData.isUploading}
            >
              <IconSymbol size={16} name="arrow.clockwise" color={BrandColors.white} />
              <Text style={styles.retryButtonText}>Повторить</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Camera Button - only show when no image selected */}
        {!pollData.imageUri && (
          <TouchableOpacity
            style={[styles.cameraButton, isProcessing && styles.buttonDisabled]}
            onPress={handleTakePhotoDebounced}
            activeOpacity={0.8}
            disabled={isProcessing}
          >
            <IconSymbol size={24} name="camera" color={BrandColors.primary} />
            <Text style={styles.cameraButtonText}>Сделать снимок</Text>
          </TouchableOpacity>
        )}

        {/* Skip Button */}
        <TouchableOpacity
          style={[styles.skipButton, isProcessing && styles.buttonDisabled]}
          onPress={() => router.push('/create/poll-details')}
          activeOpacity={0.8}
          disabled={isProcessing}
        >
          <Text style={styles.skipButtonText}>Пропустить</Text>
        </TouchableOpacity>
      </View>

      {/* Image Editor Modal */}
      <ImageEditor
        isVisible={isEditorVisible}
        useModal={true}
        imageUri={selectedImageUri}
        onEditingComplete={handleEditingComplete}
        onEditingCancel={handleEditingCancel}
        editorOptions={{
          backgroundColor: '#121212',
          controlBar: {
            position: 'bottom',
            backgroundColor: '#1a1a1a',
            cancelButton: {
              color: '#ffffff',
              text: 'Отмена',
              iconName: 'x',
            },
            cropButton: {
              color: '#8B5CF6',
              text: 'Обрезать',
              iconName: 'crop',
            },
            saveButton: {
              color: '#8B5CF6',
              text: 'Готово',
              iconName: 'check',
            },
          },
        }}
      />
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginTop: 24,
    marginBottom: 32,
  },
  dropzone: {
    borderWidth: 2,
    borderColor: BrandColors.gray,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    marginBottom: 24,
    minHeight: 280,
  },
  dropzoneContent: {
    alignItems: 'center',
    gap: 16,
  },
  dropzoneText: {
    fontSize: 16,
    color: BrandColors.gray,
    textAlign: 'center',
  },
  previewContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    minHeight: 280,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 280,
    borderRadius: 16,
  },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  uploadingText: {
    fontSize: 16,
    color: BrandColors.white,
    fontWeight: '600',
  },
  cancelButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BrandColors.white,
  },
  cancelButtonText: {
    fontSize: 13,
    color: BrandColors.white,
    fontWeight: '600',
  },
  cameraButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: BrandColors.primary,
    backgroundColor: 'transparent',
  },
  cameraButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 16,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  previewActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  replaceButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  replaceGalleryButton: {
    backgroundColor: BrandColors.primary,
  },
  replaceCameraButton: {
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
    borderWidth: 1,
    borderColor: BrandColors.primary,
  },
  replaceButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
  errorContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: BrandColors.error,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: BrandColors.primary,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    marginTop: 16,
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
});
