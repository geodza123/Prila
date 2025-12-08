import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

interface FeedHeaderProps {
  activeTab: 'poll' | 'quiz' | 'following';
  onTabChange: (tab: 'poll' | 'quiz' | 'following') => void;
  onFilterPress: () => void;
}

export default function FeedHeader({ activeTab, onTabChange, onFilterPress }: FeedHeaderProps) {
  return (
    <BlurView intensity={80} tint="dark" style={styles.container}>
      <View style={styles.content}>
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'poll' && styles.activeTab]}
            onPress={() => onTabChange('poll')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === 'poll' && styles.activeTabText]}>
              Опросы
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'quiz' && styles.activeTab]}
            onPress={() => onTabChange('quiz')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === 'quiz' && styles.activeTabText]}>
              Викторины
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === 'following' && styles.activeTab]}
            onPress={() => onTabChange('following')}
            activeOpacity={0.7}
          >
            <Text style={[styles.tabText, activeTab === 'following' && styles.activeTabText]}>
              Подписки
            </Text>
          </TouchableOpacity>
        </View>

        {/* Filter Button */}
        <TouchableOpacity
          style={styles.filterButton}
          onPress={onFilterPress}
          activeOpacity={0.7}
        >
          <IconSymbol size={24} name="line.3.horizontal.decrease.circle" color={BrandColors.white} />
        </TouchableOpacity>
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingTop: 54,
    paddingBottom: 16,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 24,
    padding: 4,
  },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: BrandColors.primary,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  activeTabText: {
    color: BrandColors.white,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
