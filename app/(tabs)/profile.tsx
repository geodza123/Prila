import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BrandColors } from '@/constants/theme';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Text style={styles.title}>Профиль</Text>
      <Text style={styles.subtitle}>Ваш профиль и настройки</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: BrandColors.gray,
    textAlign: 'center',
  },
});
