import React from 'react';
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
  const imageUrls = images.map((uri) => ({ uri }));

  return (
    <ImageView
      images={imageUrls}
      imageIndex={initialIndex}
      visible={visible}
      onRequestClose={onClose}
      swipeToCloseEnabled
      doubleTapToZoomEnabled
      presentationStyle="overFullScreen"
    />
  );
}

export default ImageViewer;
