import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

interface SuccessModalProps {
  visible: boolean;
}

export default function SuccessModal({ visible }: SuccessModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Success Icon */}
          <View style={styles.iconContainer}>
            <IconSymbol size={64} name="checkmark.circle.fill" color="#4CAF50" />
          </View>

          {/* Title */}
          <Text style={styles.title}>Успех!</Text>

          {/* Description */}
          <Text style={styles.description}>
            Ваш опрос уже в ленте и набирает голоса.
          </Text>

          {/* XP Reward */}
          <View style={styles.rewardContainer}>
            <Text style={styles.rewardText}>+5 XP</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: BrandColors.grayLight,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  rewardContainer: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    borderWidth: 2,
    borderColor: BrandColors.primary,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  rewardText: {
    fontSize: 24,
    fontWeight: '700',
    color: BrandColors.primary,
  },
});
