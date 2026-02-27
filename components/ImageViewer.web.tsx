import React from 'react';
import { Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ImageViewerProps {
    images: string[];
    initialIndex?: number;
    visible: boolean;
    onClose: () => void;
}

/**
 * Web-заглушка ImageViewer — простой модал с изображением
 * react-native-image-viewing не поддерживает web
 */
export function ImageViewer({ images, initialIndex = 0, visible, onClose }: ImageViewerProps) {
    if (!visible || images.length === 0) return null;

    const currentImage = images[initialIndex] || images[0];

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={styles.overlay}>
                <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                    <Text style={styles.closeTxt}>✕</Text>
                </TouchableOpacity>
                <Image source={{ uri: currentImage }} style={styles.image} resizeMode="contain" />
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeTxt: { color: '#fff', fontSize: 20, fontWeight: '600' },
    image: { width: '90%', height: '80%' },
});

export default ImageViewer;
