import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { BrandColors } from '@/constants/theme';

interface AgeConfirmationModalProps {
  visible: boolean;
  onConfirm: () => void;
}

export default function AgeConfirmationModal({ visible, onConfirm }: AgeConfirmationModalProps) {
  const [isChecked, setIsChecked] = useState(false);

  const handleTermsPress = () => {
    // TODO: Open WebView with Terms of Service
    console.log('Terms of Service');
  };

  const handleConfirm = () => {
    if (isChecked) {
      onConfirm();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <BlurView intensity={80} tint="dark" style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Title */}
          <Text style={styles.title}>Подтвердите ваш возраст</Text>

          {/* Description */}
          <Text style={styles.description}>
            Для использования PhotoVote вам должно быть не менее 16 лет.
          </Text>

          {/* Checkbox */}
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setIsChecked(!isChecked)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
              {isChecked && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.checkboxLabel}>Мне исполнилось 16 лет</Text>
          </TouchableOpacity>

          {/* Confirm Button */}
          <TouchableOpacity
            style={[styles.confirmButton, !isChecked && styles.confirmButtonDisabled]}
            onPress={handleConfirm}
            disabled={!isChecked}
            activeOpacity={0.8}
          >
            <Text style={[styles.confirmButtonText, !isChecked && styles.confirmButtonTextDisabled]}>
              Подтвердить
            </Text>
          </TouchableOpacity>

          {/* Legal Text */}
          <View style={styles.legalContainer}>
            <Text style={styles.legalText}>
              Нажимая "Подтвердить", вы также принимаете{' '}
              <Text style={styles.link} onPress={handleTermsPress}>
                Условия использования
              </Text>
              .
            </Text>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: 'rgba(26, 26, 26, 0.95)',
    borderRadius: 20,
    padding: 28,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: BrandColors.grayLight,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: BrandColors.gray,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  checkmark: {
    color: BrandColors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 15,
    color: BrandColors.white,
    flex: 1,
  },
  confirmButton: {
    backgroundColor: BrandColors.primary,
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmButtonDisabled: {
    backgroundColor: '#333333',
  },
  confirmButtonText: {
    color: BrandColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButtonTextDisabled: {
    color: '#666666',
  },
  legalContainer: {
    paddingHorizontal: 4,
  },
  legalText: {
    fontSize: 12,
    color: BrandColors.gray,
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    color: BrandColors.primary,
    textDecorationLine: 'underline',
  },
});
