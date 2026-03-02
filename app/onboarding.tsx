import { BrandColors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Stack } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingSlide {
    id: string;
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    color: string;
}

const SLIDES: OnboardingSlide[] = [
    {
        id: '1',
        icon: 'flame',
        title: 'Лента опросов',
        description: 'Свайпай, голосуй и узнавай мнение тысяч людей. Каждый голос приносит тебе XP и повышает уровень.',
        color: BrandColors.primary,
    },
    {
        id: '2',
        icon: 'add-circle',
        title: 'Создавай опросы',
        description: 'Задай вопрос — добавь фото, варианты ответов или шкалу. Люди проголосуют, а ты увидишь результат.',
        color: '#FF6B6B',
    },
    {
        id: '3',
        icon: 'people',
        title: 'Сообщества',
        description: 'Вступай в тематические сообщества, участвуй в опросах и отвечай на уникальные вопросы.',
        color: '#4ECDC4',
    },
    {
        id: '4',
        icon: 'trophy',
        title: 'XP и уровни',
        description: 'Зарабатывай XP за активность, поднимайся в рейтинге и открывай новые возможности.',
        color: '#FFD93D',
    },
    {
        id: '5',
        icon: 'chatbubbles',
        title: 'Чаты и подписки',
        description: 'Подписывайся на авторов, обсуждай опросы в комментариях и общайся в личных сообщениях.',
        color: '#6C5CE7',
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const flatListRef = useRef<FlatList>(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const [currentIndex, setCurrentIndex] = useState(0);

    const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
        if (viewableItems.length > 0 && viewableItems[0].index !== null) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
        } else {
            handleFinish();
        }
    };

    const handleFinish = async () => {
        await AsyncStorage.setItem('hasSeenOnboarding', 'true');
        router.replace('/(tabs)');
    };

    const handleSkip = async () => {
        await AsyncStorage.setItem('hasSeenOnboarding', 'true');
        router.replace('/(tabs)');
    };

    const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => {
        const inputRange = [
            (index - 1) * SCREEN_WIDTH,
            index * SCREEN_WIDTH,
            (index + 1) * SCREEN_WIDTH,
        ];

        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.7, 1, 0.7],
            extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.slide}>
                <Animated.View style={[styles.iconContainer, { transform: [{ scale }], opacity }]}>
                    <View style={[styles.iconCircle, { backgroundColor: item.color + '20' }]}>
                        <Ionicons name={item.icon} size={72} color={item.color} />
                    </View>
                </Animated.View>
                <Animated.View style={{ opacity }}>
                    <Text style={styles.slideTitle}>{item.title}</Text>
                    <Text style={styles.slideDescription}>{item.description}</Text>
                </Animated.View>
            </View>
        );
    };

    const isLastSlide = currentIndex === SLIDES.length - 1;

    return (
        <SafeAreaView style={styles.container}>
            <Stack.Screen options={{ headerShown: false }} />

            {/* Skip */}
            <View style={styles.header}>
                <View style={styles.headerSpacer} />
                {!isLastSlide && (
                    <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                        <Text style={styles.skipText}>Пропустить</Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Slides */}
            <Animated.FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderSlide}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: true }
                )}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                getItemLayout={(_, index) => ({
                    length: SCREEN_WIDTH,
                    offset: SCREEN_WIDTH * index,
                    index,
                })}
            />

            {/* Pagination + Button */}
            <View style={styles.footer}>
                {/* Dots */}
                <View style={styles.pagination}>
                    {SLIDES.map((_, index) => {
                        const inputRange = [
                            (index - 1) * SCREEN_WIDTH,
                            index * SCREEN_WIDTH,
                            (index + 1) * SCREEN_WIDTH,
                        ];

                        const dotWidth = scrollX.interpolate({
                            inputRange,
                            outputRange: [8, 24, 8],
                            extrapolate: 'clamp',
                        });

                        const dotOpacity = scrollX.interpolate({
                            inputRange,
                            outputRange: [0.3, 1, 0.3],
                            extrapolate: 'clamp',
                        });

                        return (
                            <Animated.View
                                key={index}
                                style={[
                                    styles.dot,
                                    { width: dotWidth, opacity: dotOpacity },
                                    index === currentIndex && styles.dotActive,
                                ]}
                            />
                        );
                    })}
                </View>

                {/* CTA Button */}
                <TouchableOpacity
                    style={[styles.nextButton, isLastSlide && styles.finishButton]}
                    onPress={handleNext}
                    activeOpacity={0.8}
                >
                    {isLastSlide ? (
                        <Text style={styles.nextButtonText}>Начать</Text>
                    ) : (
                        <>
                            <Text style={styles.nextButtonText}>Далее</Text>
                            <Ionicons name="arrow-forward" size={20} color={BrandColors.white} />
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: BrandColors.dark,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    headerSpacer: {
        flex: 1,
    },
    skipButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    skipText: {
        fontSize: 15,
        color: BrandColors.grayLight,
        fontWeight: '500',
    },
    slide: {
        width: SCREEN_WIDTH,
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    iconContainer: {
        marginBottom: 48,
    },
    iconCircle: {
        width: 160,
        height: 160,
        borderRadius: 80,
        justifyContent: 'center',
        alignItems: 'center',
    },
    slideTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: BrandColors.white,
        textAlign: 'center',
        marginBottom: 16,
    },
    slideDescription: {
        fontSize: 16,
        lineHeight: 24,
        color: BrandColors.grayLight,
        textAlign: 'center',
    },
    footer: {
        paddingHorizontal: 24,
        paddingBottom: 24,
        gap: 24,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    dot: {
        height: 8,
        borderRadius: 4,
        backgroundColor: BrandColors.primary,
    },
    dotActive: {
        backgroundColor: BrandColors.primary,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: BrandColors.primary,
        paddingVertical: 16,
        borderRadius: 16,
    },
    finishButton: {
        backgroundColor: BrandColors.primary,
    },
    nextButtonText: {
        fontSize: 17,
        fontWeight: '700',
        color: BrandColors.white,
    },
});
