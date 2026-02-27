import { Feather } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, StyleSheet, TouchableOpacity } from 'react-native';
import ImageView from 'react-native-image-viewing';

interface ImageViewerProps {
  /** Array of image URIs to display */
  images: string[];
  /** Index of initial image to show */
  initialIndex?: number;
  /** Whether the viewer is visible */
  visible: boolean;
  /** Callback when viewer is closed */
  onClose: () => void;
}

/**
 * Full-screen image viewer with pinch-to-zoom and swipe-to-close
 * Used for viewing poll images in full resolution
 */
export function ImageViewer({
  images,
  initialIndex = 0,
  visible,
  onClose,
}: ImageViewerProps) {
  const [isSaving, setIsSaving] = useState(false);
  const imageUrls = images.map((uri) => ({ uri }));

  const handleSavePhoto = async (imageIndex: number) => {
    try {
      if (isSaving) return;
      setIsSaving(true);

      const imageUrl = images[imageIndex];
      if (!imageUrl) return;

      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Доступ запрещен', 'Для сохранения фото нужен доступ к вашей галерее.');
        return;
      }

      // Download image to local file system first
      const fileExt = imageUrl.split('.').pop()?.split('?')[0] || 'jpg';
      const fileName = `photovote_${Date.now()}.${fileExt}`;
      // @ts-ignore - documentDirectory is a valid export in expo-file-system
      if (!FileSystem.documentDirectory) {
        Alert.alert('Ошибка', 'Не удалось определить директорию для сохранения.');
        return;
      }
      // @ts-ignore - documentDirectory is a valid export in expo-file-system
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      const downloadRes = await FileSystem.downloadAsync(imageUrl, fileUri);

      // Save local file to media library
      await MediaLibrary.saveToLibraryAsync(downloadRes.uri);

      Alert.alert('Готово', 'Фото успешно сохранено в галерею!');
    } catch (error) {
      console.error('Error saving image:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить фотографию.');
    } finally {
      setIsSaving(false);
    }
  };

  const HeaderComponent = ({ imageIndex }: { imageIndex: number }) => (
    <SafeAreaView style={styles.headerContainer}>
      <TouchableOpacity
        style={styles.closeButton}
        onPress={onClose}
        disabled={isSaving}
      >
        <Feather name="x" size={24} color="#FFF" />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.saveButton}
        onPress={() => handleSavePhoto(imageIndex)}
        disabled={isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <Feather name="download" size={24} color="#FFF" />
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );

  return (
    <ImageView
      images={imageUrls}
      imageIndex={initialIndex}
      visible={visible}
      onRequestClose={onClose}
      swipeToCloseEnabled={!isSaving}
      doubleTapToZoomEnabled
      presentationStyle="overFullScreen"
      HeaderComponent={HeaderComponent}
    />
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20, // Optional slight margin if SafeAreaView isn't enough on some devices
    zIndex: 10,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default ImageViewer;
