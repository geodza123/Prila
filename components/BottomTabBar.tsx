import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors, SharedStyles } from '@/constants/theme';
import { useTourMeasurements } from '@/contexts/TourMeasurementsContext';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { registerRef } = useTourMeasurements();

  // Refs на иконки вкладок для точного spotlight в туре
  const tabRefs = useRef<Record<string, View | null>>({});

  const getIconName = (routeName: string, isFocused: boolean) => {
    switch (routeName) {
      case 'index': return isFocused ? 'flame.fill' : 'flame';
      case 'my-polls': return isFocused ? 'chart.bar.fill' : 'chart.bar';
      case 'create': return isFocused ? 'plus.square.fill' : 'plus.square';
      case 'favorites': return isFocused ? 'bookmark.fill' : 'bookmark';
      case 'messages': return isFocused ? 'envelope.fill' : 'envelope';
      case 'profile': return isFocused ? 'person.crop.circle.fill' : 'person.crop.circle';
      default: return 'circle';
    }
  };

  // Регистрируем ref-ы на все вкладки с задержкой (layout должен быть готов)
  useEffect(() => {
    const t = setTimeout(() => {
      Object.entries(tabRefs.current).forEach(([name, ref]) => {
        if (ref) registerRef(`tab_${name}`, ref);
      });
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const handlePress = (route: typeof state.routes[0]) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });
    const routeIndex = state.routes.findIndex(r => r.key === route.key);
    if (state.index !== routeIndex && !event.defaultPrevented) {
      navigation.navigate(route.name);
    }
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom || 16 }]}>
      <BlurView intensity={80} tint="dark" style={styles.container}>
        <View style={styles.content}>
          {state.routes.map((route) => {
            if (route.name === 'favorites') return null;
            const { options } = descriptors[route.key];
            const routeIndex = state.routes.findIndex(r => r.key === route.key);
            const label = options.tabBarLabel ?? options.title ?? route.name;
            const isFocused = state.index === routeIndex;

            return (
              <TouchableOpacity
                key={route.key}
                ref={(ref) => { tabRefs.current[route.name] = ref }}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                onPress={() => handlePress(route)}
                style={styles.tabButton}
                activeOpacity={0.7}
              >
                <View style={isFocused ? styles.iconGlow : undefined}>
                  <IconSymbol
                    size={22}
                    name={getIconName(route.name, isFocused)}
                    color={isFocused ? BrandColors.primaryLight : BrandColors.textMuted}
                  />
                </View>
                <Text
                  style={[styles.tabLabel, isFocused && styles.tabLabelActive]}
                  numberOfLines={1}
                >
                  {label as string}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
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
    paddingTop: 8,
    paddingBottom: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  tabLabel: { fontSize: 13, fontWeight: '600', color: BrandColors.textMuted },
  tabLabelActive: {
    color: BrandColors.primaryLight,
    textShadowColor: BrandColors.primary,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  iconGlow: {
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
});
