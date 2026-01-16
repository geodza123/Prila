import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { ImageEditor } from 'expo-dynamic-image-crop';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useCreatePoll } from '@/contexts/CreatePollContext';
import { api } from '@/lib/api';

interface CroppedImageData {
  uri: string;
  width: number;
  height: number;
}

export default function UploadPhotoScreen() {
  const router = useRouter();
  const { pollData, setImageUri, setImageUrl } = useCreatePoll();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadAborted, setUploadAborted] = useState(false);

  // Image editor state
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [isEditorVisible, setIsEditorVisible] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handleCancelUpload = () => {
    setUploadAborted(true);
    setIsUploading(false);
    setIsLoading(false);
    setImageUri(null);
    setImageUrl(null);
  };

  const uploadImageToS3 = async (uri: string): Promise<string> => {
    console.log('[Upload] Starting upload, uri:', uri);
    setIsUploading(true);
    setUploadAborted(false);
    try {
      const filename = `poll-${Date.now()}.jpg`;
      console.log('[Upload] Calling api.uploadImageViaProxy...');
      const result = await api.uploadImageViaProxy(uri, filename);
      console.log('[Upload] Success:', result);
      if (uploadAborted) {
        throw new Error('Upload cancelled');
      }
      return result.publicUrl;
    } catch (error) {
      console.error('[Upload] Error:', error);
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Handle cropped image from editor
   */
  const handleEditingComplete = async (croppedData: CroppedImageData) => {
    console.log('[Editor] Editing complete, croppedData:', croppedData);
    setIsEditorVisible(false);
    setSelectedImageUri(null);

    try {
      setImageUri(croppedData.uri);

      // Upload to S3
      const uploadedUrl = await uploadImageToS3(croppedData.uri);
      setImageUrl(uploadedUrl);

      // Navigate to poll details screen
      router.push('/create/poll-details');
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Ошибка', 'Не удалось загрузить фото. Попробуйте снова.');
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
        Alert.alert(
          'Нужно разрешение',
          'Пожалуйста, разрешите доступ к галерее в настройках'
        );
        return;
      }

      setIsLoading(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1.0,
      });

      setIsLoading(false);

      if (!result.canceled && result.assets[0]) {
        // Open image editor
        setSelectedImageUri(result.assets[0].uri);
        setIsEditorVisible(true);
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error picking image:', error);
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
        allowsEditing: false,
        quality: 1.0,
      });

      setIsLoading(false);

      if (!result.canceled && result.assets[0]) {
        // Open image editor
        setSelectedImageUri(result.assets[0].uri);
        setIsEditorVisible(true);
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Error taking photo:', error);
      Alert.alert('Ошибка', 'Не удалось сделать снимок');
    }
  };

  const isProcessing = isLoading || isUploading;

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
            <Image source={{ uri: pollData.imageUri }} style={styles.previewImage} />
            {isUploading && (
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
          </View>
        ) : (
          <TouchableOpacity
            style={styles.dropzone}
            onPress={handlePickImage}
            activeOpacity={0.8}
            disabled={isProcessing}
          >
            <View style={styles.dropzoneContent}>
              {isLoading ? (
                <ActivityIndicator size="large" color={BrandColors.gray} />
              ) : (
                <IconSymbol size={48} name="cloud.upload" color={BrandColors.gray} />
              )}
              <Text style={styles.dropzoneText}>
                {isLoading ? 'Загрузка...' : 'Нажмите, чтобы загрузить фото'}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Camera Button */}
        <TouchableOpacity
          style={[styles.cameraButton, isProcessing && styles.buttonDisabled]}
          onPress={handleTakePhoto}
          activeOpacity={0.8}
          disabled={isProcessing}
        >
          <IconSymbol size={24} name="camera" color={BrandColors.primary} />
          <Text style={styles.cameraButtonText}>Сделать снимок</Text>
        </TouchableOpacity>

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
    fontSize: 24,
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
    fontSize: 14,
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
});
