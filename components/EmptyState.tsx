import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

interface EmptyStateProps {
  onCreatePress: () => void;
}

export default function EmptyState({ onCreatePress }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <IconSymbol size={64} name="plus.magnifyingglass" color={BrandColors.gray} />
      </View>

      <Text style={styles.title}>У вас пока нет опросов</Text>

      <Text style={styles.description}>
        Нажмите "+", чтобы создать свой первый опрос и начать собирать мнения
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={onCreatePress}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Создать опрос</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 24,
    opacity: 0.6,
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
    color: BrandColors.gray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
