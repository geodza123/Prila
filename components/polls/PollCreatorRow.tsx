import { BrandColors } from '@/constants/theme';
import { PollCreator } from '@/lib/apiTypes';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PollCreatorRowProps {
  creator: PollCreator | undefined;
  isFavorite: boolean;
  isFollowing: boolean;
  isOwnPoll: boolean;
  showFollowButton: boolean;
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
  onCreatorPress,
  onFollow,
  onFavorite,
  onShare,
  onOpenMenu,
}: PollCreatorRowProps) {
  if (!creator) return null;

  const getInitial = () => {
    if (creator.hideEmail) return 'А';
    return (creator.username || 'А')[0].toUpperCase();
  };

  const getDisplayName = () => {
    if (creator.hideEmail) return 'Аноним';
    return creator.username || 'Аноним';
  };

  return (
    <View style={styles.creatorRow}>
      <TouchableOpacity
        style={styles.creatorContainer}
        onPress={onCreatorPress}
        activeOpacity={0.7}
      >
        <View style={styles.creatorAvatar}>
          {creator.avatar ? (
            <Image source={{ uri: creator.avatar }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>{getInitial()}</Text>
          )}
        </View>
        <Text style={styles.creatorName} numberOfLines={1} ellipsizeMode="tail">
          {getDisplayName()}
        </Text>

        {/* Follow button */}
        {!isOwnPoll && showFollowButton && (
          <TouchableOpacity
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
        <TouchableOpacity style={styles.actionButton} onPress={onFavorite} activeOpacity={0.7}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? '#FF453A' : BrandColors.white}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onShare} activeOpacity={0.7}>
          <Ionicons name="share-outline" size={20} color={BrandColors.white} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={onOpenMenu} activeOpacity={0.7}>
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
    minWidth: 0, // Allow text to shrink
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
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
  followButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
  },
  followingButtonText: {
    color: BrandColors.grayLight,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
