import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';

interface PollMenuProps {
  visible: boolean;
  isFavorite: boolean;
  onClose: () => void;
  onFavorite: () => void;
  onShare: () => void;
  onNotInterested: () => void;
  onReport: () => void;
}

export default function PollMenu({
  visible,
  isFavorite,
  onClose,
  onFavorite,
  onShare,
  onNotInterested,
  onReport,
}: PollMenuProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <View style={styles.menuModal}>
          {/* Like */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              onClose();
              onFavorite();
            }}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? '#FF453A' : BrandColors.white}
            />
            <Text style={styles.menuItemText}>
              {isFavorite ? 'Убрать из избранного' : 'В избранное'}
            </Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Share */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              onClose();
              onShare();
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="share-outline" size={22} color={BrandColors.white} />
            <Text style={styles.menuItemText}>Поделиться</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Not interested */}
          <TouchableOpacity style={styles.menuItem} onPress={onNotInterested} activeOpacity={0.7}>
            <Ionicons name="eye-off-outline" size={22} color={BrandColors.white} />
            <Text style={styles.menuItemText}>Не интересует</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Report */}
          <TouchableOpacity style={styles.menuItem} onPress={onReport} activeOpacity={0.7}>
            <Ionicons name="flag-outline" size={22} color="#FF453A" />
            <Text style={[styles.menuItemText, { color: '#FF453A' }]}>Пожаловаться</Text>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Cancel */}
          <TouchableOpacity style={styles.menuItem} onPress={onClose} activeOpacity={0.7}>
            <Ionicons name="close-outline" size={22} color={BrandColors.grayLight} />
            <Text style={[styles.menuItemText, { color: BrandColors.grayLight }]}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  menuModal: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    width: '100%',
    maxWidth: 300,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    gap: 14,
  },
  menuItemText: {
    fontSize: 17,
    fontWeight: '500',
    color: BrandColors.white,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
});
