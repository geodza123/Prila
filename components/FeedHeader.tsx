import { BrandColors, SharedStyles } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { top: insets.top || 54 }]}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
    ...SharedStyles.neonGlow,
  },
  container: {
    borderRadius: 24,
    overflow: 'hidden',
    ...SharedStyles.neonBorder,
    backgroundColor: 'rgba(12, 12, 30, 0.4)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 22,
    padding: 3,
    ...SharedStyles.neonBorder,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: BrandColors.primaryDark,
    ...SharedStyles.neonGlow,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.textSecondary,
  },
  activeTabText: {
    color: BrandColors.white,
    fontWeight: '700',
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BrandColors.surface,
    ...SharedStyles.neonBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
