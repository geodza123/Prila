import { BrandColors } from '@/constants/theme';
import { PollOption } from '@/lib/apiTypes';
import { Image } from 'expo-image';
import React, { useCallback, useRef, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
    ViewToken
} from 'react-native';

const CARD_HORIZONTAL_MARGIN = 32;
const CARD_WIDTH = Dimensions.get('window').width - CARD_HORIZONTAL_MARGIN;

interface PollImageCarouselProps {
    options: PollOption[];
    onImageTap?: (index: number) => void;
}

/**
 * Instagram-style карусель: свайп фото вариантов + точки-индикаторы.
 * Рендерится только если хотя бы одна опция имеет imageUrl.
 */
export default function PollImageCarousel({ options, onImageTap }: PollImageCarouselProps) {
    const [activeIndex, setActiveIndex] = useState(0);

    const optionsWithImages = options.filter((opt) => opt.imageUrl);
    if (optionsWithImages.length === 0) return null;

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0 && viewableItems[0].index !== null) {
                setActiveIndex(viewableItems[0].index);
            }
        }
    ).current;

    const viewabilityConfig = useRef({
        viewAreaCoveragePercentThreshold: 50,
    }).current;

    const renderItem = useCallback(
        ({ item, index }: { item: PollOption; index: number }) => (
            <Pressable style={styles.slide} onPress={() => onImageTap?.(index)}>
                <Image
                    source={{ uri: item.imageUrl! }}
                    style={styles.image}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    placeholder={{ blurhash: 'L6Pj0^jE.AyE_3t7t7R**0o#DgR4' }}
                    transition={200}
                />
                {/* Подпись варианта поверх фото */}
                <View style={styles.labelOverlay}>
                    <Text style={styles.labelText} numberOfLines={2}>
                        {item.text}
                    </Text>
                </View>
            </Pressable>
        ),
        [onImageTap]
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={optionsWithImages}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled={false}
                snapToInterval={CARD_WIDTH}
                snapToAlignment="center"
                decelerationRate="fast"
                showsHorizontalScrollIndicator={false}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                bounces={false}
            />
            {/* Точки-индикаторы */}
            {optionsWithImages.length > 1 && (
                <View style={styles.dotsContainer}>
                    {optionsWithImages.map((opt, index) => (
                        <View
                            key={opt.id}
                            style={[
                                styles.dot,
                                index === activeIndex && styles.dotActive,
                            ]}
                        />
                    ))}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'relative',
    },
    slide: {
        width: CARD_WIDTH,
        aspectRatio: 3 / 4,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    labelOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    labelText: {
        fontSize: 16,
        fontWeight: '600',
        color: BrandColors.white,
    },
    dotsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        position: 'absolute',
        bottom: 44,
        left: 0,
        right: 0,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
    },
    dotActive: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: BrandColors.white,
    },
});
