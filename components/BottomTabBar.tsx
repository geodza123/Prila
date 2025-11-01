import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

export default function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <BlurView intensity={80} tint="dark" style={styles.container}>
      <View style={[styles.content, { paddingBottom: insets.bottom || 8 }]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? options.title ?? route.name;
          const isFocused = state.index === index;

          // Get icon name based on route
          const getIconName = () => {
            switch (route.name) {
              case 'index':
                return isFocused ? 'flame.fill' : 'flame';
              case 'my-polls':
                return isFocused ? 'chart.bar.fill' : 'chart.bar';
              case 'create':
                return 'plus.app.fill';
              case 'favorites':
                return isFocused ? 'bookmark.fill' : 'bookmark';
              case 'profile':
                return isFocused ? 'person.crop.circle.fill' : 'person.crop.circle';
              default:
                return 'circle';
            }
          };

          // Special styling for create button
          const isCreateButton = route.name === 'create';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tabButton}
              activeOpacity={0.7}
            >
              {isCreateButton ? (
                // Create button with special styling
                <View style={styles.createButtonContainer}>
                  <View style={styles.createButton}>
                    <IconSymbol
                      size={28}
                      name={getIconName()}
                      color={BrandColors.white}
                    />
                  </View>
                </View>
              ) : (
                // Regular tab button
                <View style={styles.tabContent}>
                  <IconSymbol
                    size={24}
                    name={getIconName()}
                    color={isFocused ? BrandColors.primary : 'rgba(255, 255, 255, 0.5)'}
                  />
                  <Text
                    style={[
                      styles.tabLabel,
                      isFocused && styles.tabLabelActive,
                    ]}
                  >
                    {label as string}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  content: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  tabContent: {
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.5)',
  },
  tabLabelActive: {
    color: BrandColors.primary,
  },
  createButtonContainer: {
    alignItems: 'center',
    marginTop: -20,
  },
  createButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
