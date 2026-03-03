import TourPointer from '@/components/TourPointer'
import { BrandColors } from '@/constants/theme'
import { useTour } from '@/contexts/TourContext'
import { useTourMeasurements } from '@/contexts/TourMeasurementsContext'
import { Ionicons } from '@expo/vector-icons'
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

const { width: W, height: H } = Dimensions.get('window')

interface SpotlightState {
    cx: number    // центр X
    cy: number    // центр Y
    w: number     // ширина прямоугольника (с отступами)
    h: number     // высота прямоугольника (с отступами)
    rx: number    // border-radius
}

/**
 * SVG-маска с вырезанным скруглённым прямоугольником.
 * Для иконок (w≈h) выглядит как круг, для кнопок — как pill.
 */
function SpotlightBackdrop({ cx, cy, w, h, rx }: SpotlightState) {
    // SVG rounded-rect path через relative cubic bezier (стандартный паттерн)
    const x = cx - w / 2
    const y = cy - h / 2
    const holeD = [
        `M 0 0 H ${W} V ${H} H 0 Z`,
        `M ${x + rx} ${y}`,
        `h ${w - 2 * rx}`,
        `q ${rx} 0 ${rx} ${rx}`,
        `v ${h - 2 * rx}`,
        `q 0 ${rx} ${-rx} ${rx}`,
        `h ${-(w - 2 * rx)}`,
        `q ${-rx} 0 ${-rx} ${-rx}`,
        `v ${-(h - 2 * rx)}`,
        `q 0 ${-rx} ${rx} ${-rx}`,
        'Z',
    ].join(' ')
    return (
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject} pointerEvents="none">
            <Path d={holeD} fill="rgba(0,0,0,0.75)" fillRule="evenodd" />
        </Svg>
    )
}

function SolidBackdrop() {
    return (
        <Svg width={W} height={H} style={StyleSheet.absoluteFillObject} pointerEvents="none">
            <Rect x={0} y={0} width={W} height={H} fill="rgba(0,0,0,0.65)" />
        </Svg>
    )
}

export default function TourOverlay() {
    const { isTourActive, currentStep, totalSteps, currentStepData, nextStep, prevStep, endTour } = useTour()
    const { measure } = useTourMeasurements()
    const insets = useSafeAreaInsets()
    const fadeAnim = useRef(new Animated.Value(0)).current
    const slideAnim = useRef(new Animated.Value(16)).current
    const [spotlight, setSpotlight] = useState<SpotlightState | null>(null)

    useEffect(() => {
        if (!isTourActive) return
        fadeAnim.setValue(0)
        slideAnim.setValue(16)
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 120, friction: 12, useNativeDriver: true }),
        ]).start()

        const step = currentStepData

        if (step.targetElement) {
            const t = setTimeout(async () => {
                const rect = await measure(step.targetElement!)
                if (rect) {
                    const PAD = 14  // отступ вокруг элемента
                    const w = rect.width + PAD * 2
                    const h = rect.height + PAD * 2
                    const cx = rect.pageX + rect.width / 2
                    const cy = rect.pageY + rect.height / 2
                    // Для «пилюль» и кнопок — pill radius; для небольших иконок — почти круг
                    const rx = Math.min(h / 2, 22)
                    setSpotlight({ cx, cy, w, h, rx })
                } else {
                    setSpotlight(null)
                }
            }, 450)
            return () => clearTimeout(t)
        } else if (step.pointer) {
            // fallback: фиксированные координаты (например, верхние вкладки)
            const { x, y, r } = step.pointer
            setSpotlight({ cx: W * x, cy: H * y, w: r * 2, h: r * 2, rx: r })
        } else {
            setSpotlight(null)
        }
    }, [currentStep, isTourActive])

    if (!isTourActive) return null

    const isFirst = currentStep === 0
    const isLast = currentStep === totalSteps - 1
    const pos = currentStepData.position

    const tooltipVertical =
        pos === 'top' ? { top: insets.top + 44 }
            : pos === 'bottom' ? { bottom: insets.bottom + 72 }
                : { top: '35%' as any }

    return (
        <Animated.View style={[styles.overlay, { opacity: fadeAnim }]} pointerEvents="box-none">
            {/* Backdrop с вырезом */}
            {spotlight ? (
                <SpotlightBackdrop {...spotlight} />
            ) : (
                <SolidBackdrop />
            )}

            {/* Пульсирующая рамка точно поверх элемента */}
            {spotlight && (
                <TourPointer
                    cx={spotlight.cx}
                    cy={spotlight.cy}
                    w={spotlight.w}
                    h={spotlight.h}
                    rx={spotlight.rx}
                    visible={isTourActive}
                />
            )}

            {/* Карточка тура */}
            <Animated.View
                style={[styles.card, tooltipVertical, { transform: [{ translateY: slideAnim }] }]}
                pointerEvents="auto"
            >
                {/* Прогресс-точки */}
                <View style={styles.dots}>
                    {Array.from({ length: totalSteps }).map((_, i) => (
                        <View
                            key={i}
                            style={[styles.dot, i === currentStep && styles.dotActive, i < currentStep && styles.dotDone]}
                        />
                    ))}
                </View>

                <Text style={styles.title}>{currentStepData.title}</Text>
                <Text style={styles.description}>{currentStepData.description}</Text>

                {currentStepData.hint && (
                    <View style={styles.hintBox}>
                        <Text style={styles.hintText}>{currentStepData.hint}</Text>
                    </View>
                )}

                <View style={styles.actions}>
                    <TouchableOpacity onPress={endTour} activeOpacity={0.7}>
                        <Text style={styles.skipText}>Пропустить</Text>
                    </TouchableOpacity>
                    <View style={styles.navRow}>
                        {!isFirst && (
                            <TouchableOpacity onPress={prevStep} style={styles.backBtn} activeOpacity={0.7}>
                                <Ionicons name="arrow-back" size={15} color={BrandColors.white} />
                                <Text style={styles.backText}>Назад</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            onPress={isLast ? endTour : nextStep}
                            style={[styles.nextBtn, isLast && styles.nextBtnFinish]}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.nextText}>{isLast ? '🚀 Начать!' : 'Далее'}</Text>
                            {!isLast && <Ionicons name="arrow-forward" size={15} color={BrandColors.white} />}
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.counter}>{currentStep + 1} / {totalSteps}</Text>
            </Animated.View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    overlay: { ...StyleSheet.absoluteFillObject, zIndex: 9999 },
    card: {
        position: 'absolute',
        left: 12, right: 12,
        backgroundColor: 'rgba(12, 8, 26, 0.92)',
        borderRadius: 20,
        paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12,
        borderWidth: 1, borderColor: 'rgba(128, 90, 213, 0.35)',
        shadowColor: BrandColors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.35, shadowRadius: 16, elevation: 20,
    },
    dots: { flexDirection: 'row', gap: 4, marginBottom: 10, justifyContent: 'center', flexWrap: 'wrap' },
    dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.13)' },
    dotActive: { width: 14, backgroundColor: BrandColors.primary },
    dotDone: { backgroundColor: 'rgba(128, 90, 213, 0.38)' },
    title: { fontSize: 17, fontWeight: '800', color: BrandColors.white, textAlign: 'center', marginBottom: 7, letterSpacing: -0.2 },
    description: { fontSize: 13, lineHeight: 19, color: 'rgba(255,255,255,0.70)', textAlign: 'center', marginBottom: 10 },
    hintBox: {
        backgroundColor: 'rgba(128, 90, 213, 0.14)',
        borderRadius: 9, paddingVertical: 5, paddingHorizontal: 10, marginBottom: 10,
        borderWidth: 1, borderColor: 'rgba(128, 90, 213, 0.28)',
    },
    hintText: { fontSize: 11, color: BrandColors.primary, fontWeight: '600', textAlign: 'center' },
    actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    skipText: { fontSize: 11, color: 'rgba(255,255,255,0.28)', fontWeight: '500' },
    navRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
    backBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 3,
        paddingVertical: 7, paddingHorizontal: 11, borderRadius: 9,
        backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
    },
    backText: { fontSize: 12, color: BrandColors.white, fontWeight: '600' },
    nextBtn: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingVertical: 8, paddingHorizontal: 16, borderRadius: 11,
        backgroundColor: BrandColors.primary,
    },
    nextBtnFinish: { backgroundColor: '#22C55E', paddingHorizontal: 18 },
    nextText: { fontSize: 13, color: BrandColors.white, fontWeight: '700' },
    counter: { fontSize: 10, color: 'rgba(255,255,255,0.20)', textAlign: 'center', marginTop: 8 },
})
