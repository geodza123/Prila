// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolWeight, SymbolViewProps } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  // Tab bar icons
  'flame': 'local-fire-department',
  'flame.fill': 'local-fire-department',
  'chart.bar': 'bar-chart',
  'chart.bar.fill': 'bar-chart',
  'plus.app.fill': 'add',
  'bookmark': 'bookmark-border',
  'bookmark.fill': 'bookmark',
  'person.crop.circle': 'person-outline',
  'person.crop.circle.fill': 'person',
  'circle': 'circle',
  // Filter & other icons
  'line.3.horizontal.decrease.circle': 'filter-list',
  // Navigation icons
  'chevron.left': 'chevron-left',
  'xmark': 'close',
  // Upload/Photo icons
  'cloud.upload': 'cloud-upload',
  'camera': 'camera-alt',
  // Action icons
  'minus.circle': 'remove-circle-outline',
  'plus.circle': 'add-circle-outline',
  'info.circle': 'info-outline',
  'eye': 'visibility',
  // Profile menu icons
  'list.bullet': 'list',
  'trophy.fill': 'emoji-events',
  'gearshape.fill': 'settings',
  'arrow.right.square': 'logout',
  // Misc icons
  'photo': 'photo',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export type SFSymbols6_0 = IconSymbolName;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: SFSymbols6_0;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
