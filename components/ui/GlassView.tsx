import { BrandColors, SharedStyles } from '@/constants/theme';
import { BlurView } from 'expo-blur';
import React from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

interface GlassViewProps {
    children: React.ReactNode;
    style?: ViewStyle | (ViewStyle | false | undefined)[];
    intensity?: number;
    /** Фиолетовый glow-бордер вместо белого */
    glowBorder?: boolean;
}

/**
 * Glassmorphism-контейнер с blur-эффектом.
 * На iOS использует настоящий BlurView, на Android — полупрозрачный фон.
 */
export default function GlassView({ children, style, intensity = 40, glowBorder }: GlassViewProps) {
    const borderStyle = glowBorder ? styles.glowBorder : styles.defaultBorder;

    if (Platform.OS === 'ios') {
        return (
            <BlurView intensity={intensity} tint="dark" style={[styles.container, borderStyle, style]}>
                {children}
            </BlurView>
        );
    }

    // Android fallback — полупрозрачный фон без blur
    return (
        <View style={[styles.container, styles.androidFallback, borderStyle, style]}>
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
    },
    defaultBorder: {
        ...SharedStyles.neonBorder,
    },
    glowBorder: {
        ...SharedStyles.neonBorderStrong,
        ...SharedStyles.neonGlow,
    },
    androidFallback: {
        backgroundColor: 'rgba(12, 12, 30, 0.85)',
    },
});
