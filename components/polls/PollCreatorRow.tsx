import { BrandColors } from '@/constants/theme';
import { useTourMeasurements } from '@/contexts/TourMeasurementsContext';
import { PollCreator } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';

interface PollCreatorRowProps {
  creator: PollCreator | undefined;
  isFavorite: boolean;
  isFollowing: boolean;
  isOwnPoll: boolean;
  showFollowButton: boolean;
  /** Если true — это первая карточка в ленте, именно её элементы регистрируем в туре */
  isFirstCard?: boolean;
  onCreatorPress: () => void;
  onFollow: () => void;
  onFavorite: () => void;
  onShare: () => void;
  onOpenMenu: () => void;
}

export default function PollCreatorRow({
  creator,
  isFavorite,
  isFollowing,
  isOwnPoll,
  showFollowButton,
  isFirstCard = false,
  onCreatorPress,
  onFollow,
  onFavorite,
  onShare,
  onOpenMenu,
}: PollCreatorRowProps) {
  const { registerRef } = useTourMeasurements();

  // Refs для тура — регистрируются только для первой карточки в ленте
  const heartRef = useRef<View>(null);
  const shareRef = useRef<View>(null);
  const menuRef = useRef<View>(null);
  const followRef = useRef<View>(null);

  useEffect(() => {
    if (!isFirstCard) return;
    // Небольшая задержка чтобы layout успел отрисоваться
    const t = setTimeout(() => {
      registerRef('heart', heartRef.current);
      registerRef('share', shareRef.current);
      registerRef('menu', menuRef.current);
      registerRef('subscribe', followRef.current);
    }, 300);
    return () => clearTimeout(t);
  }, [isFirstCard]);

  if (!creator) return null;

  const getInitial = () => {
    if (creator.hideEmail) return 'А';
    return (creator.username || 'А')[0].toUpperCase();
  };

  const getDisplayName = () => {
    if (creator.hideEmail) return 'Аноnim';
    return creator.username || 'Аноним';
  };

  return (
    <View style={styles.creatorRow}>
      <TouchableOpacity
        style={styles.creatorContainer}
        onPress={onCreatorPress}
        activeOpacity={0.7}
      >
        <View style={styles.creatorAvatarRing}>
          <View style={styles.creatorAvatar}>
            {creator.avatar ? (
              <Image source={{ uri: creator.avatar }} style={styles.avatarImage} cachePolicy="memory-disk" transition={150} />
            ) : (
              <Text style={styles.avatarText}>{getInitial()}</Text>
            )}
          </View>
        </View>
        <Text style={styles.creatorName} numberOfLines={1} ellipsizeMode="tail">
          {getDisplayName()}
        </Text>

        {/* Follow button */}
        {!isOwnPoll && showFollowButton && (
          <TouchableOpacity
            ref={followRef}
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={(e) => {
              e.stopPropagation();
              onFollow();
            }}
            activeOpacity={0.7}
          >
            <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
              {isFollowing ? 'Подписан' : 'Подписаться'}
            </Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity ref={heartRef} style={styles.actionButton} onPress={onFavorite} activeOpacity={0.7}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? '#FF453A' : BrandColors.white}
          />
        </TouchableOpacity>

        <TouchableOpacity ref={shareRef} style={styles.actionButton} onPress={onShare} activeOpacity={0.7}>
          <Ionicons name="share-outline" size={20} color={BrandColors.white} />
        </TouchableOpacity>

        <TouchableOpacity ref={menuRef} style={styles.actionButton} onPress={onOpenMenu} activeOpacity={0.7}>
          <Ionicons name="ellipsis-horizontal" size={20} color={BrandColors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  creatorAvatarRing: {
    padding: 3,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(128, 90, 213, 0.4)',
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 6,
    backgroundColor: 'rgba(128, 90, 213, 0.1)',
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: BrandColors.primaryLight,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontSize: 16, fontWeight: '700', color: BrandColors.white },
  creatorName: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    flexShrink: 1,
    maxWidth: 120,
  },
  followButton: {
    backgroundColor: BrandColors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginLeft: 6,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: BrandColors.grayLight,
  },
  followButtonText: { fontSize: 13, fontWeight: '600', color: BrandColors.white },
  followingButtonText: { color: BrandColors.grayLight },
  actionButtons: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
