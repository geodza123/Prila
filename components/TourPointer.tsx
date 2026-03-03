import React, { useEffect, useRef, useState } from 'react'
import { Animated, StyleSheet } from 'react-native'

interface TourPointerProps {
    cx: number   // центр X в пикселях
    cy: number   // центр Y в пикселях
    w: number    // ширина highlight-прямоугольника
    h: number    // высота
    rx: number   // border-radius
    visible: boolean
}

/**
 * Пульсирующая рамка-подсветка.
 * Позиция: обычный React state (plain numbers, не Animated.Value) — zero driver conflicts.
 * Анимируется только opacity через useNativeDriver: false.
 */
export default function TourPointer({ cx, cy, w, h, rx, visible }: TourPointerProps) {
    const opacity = useRef(new Animated.Value(0.8)).current
    const [layout, setLayout] = useState({ left: cx - w / 2, top: cy - h / 2, w, h, rx })

    useEffect(() => {
        setLayout({ left: cx - w / 2, top: cy - h / 2, w, h, rx })
    }, [cx, cy, w, h, rx])

    // Пульсация opacity — useNativeDriver: false, никакого конфликта с layout
    useEffect(() => {
        if (!visible) return
        const anim = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1.0, duration: 700, useNativeDriver: false }),
                Animated.timing(opacity, { toValue: 0.35, duration: 700, useNativeDriver: false }),
            ])
        )
        anim.start()
        return () => { anim.stop(); opacity.setValue(0.8) }
    }, [visible])

    if (!visible) return null

    return (
        <Animated.View
            pointerEvents="none"
            style={[
                styles.ring,
                {
                    left: layout.left,
                    top: layout.top,
                    width: layout.w,
                    height: layout.h,
                    borderRadius: layout.rx,
                    opacity,
                },
            ]}
        />
    )
}

const styles = StyleSheet.create({
    ring: {
        position: 'absolute',
        zIndex: 10000,
        borderWidth: 2.5,
        borderColor: '#FFD60A',
        backgroundColor: 'rgba(255, 214, 10, 0.08)',
        shadowColor: '#FFD60A',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 10,
    },
})
