import { BrandColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type FeedTab = 'poll' | 'knowledge' | 'predictions' | 'following'

interface FeedHeaderProps {
  activeTab: FeedTab;
  onTabChange: (tab: FeedTab) => void;
  onFilterPress: () => void;
}

const TABS: { key: FeedTab; label: string }[] = [
  { key: 'poll', label: 'Опросы' },
  { key: 'knowledge', label: 'Знания' },
  { key: 'predictions', label: 'Пари' },
  { key: 'following', label: 'Подписки' },
]

export default function FeedHeader({ activeTab, onTabChange, onFilterPress }: FeedHeaderProps) {
  const router = useRouter();

  return (
    <BlurView intensity={80} tint="dark" style={styles.container}>
      <View style={styles.content}>
        {/* Табы */}
        <View style={styles.tabsRow}>
          {TABS.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, isActive && styles.activeTab]}
                onPress={() => onTabChange(tab.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.tabText, isActive && styles.activeTabText]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Кнопка сообществ */}
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/communities')}
          activeOpacity={0.7}
        >
          <Ionicons name="people" size={18} color={BrandColors.white} />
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
    paddingBottom: 14,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: BrandColors.surface,
    borderRadius: 22,
    padding: 3,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: BrandColors.primary,
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.textSecondary,
  },
  activeTabText: {
    color: BrandColors.white,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BrandColors.surface,
    borderWidth: 1,
    borderColor: BrandColors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
