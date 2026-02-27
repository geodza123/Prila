import CategoryCard from '@/components/CategoryCard';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useCreatePoll } from '@/contexts/CreatePollContext';
import { mixpanel } from '@/lib/mixpanel';
import { CATEGORIES } from '@/types/category';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SelectCategoryScreen() {
  const router = useRouter();
  const { communityId, communityName } = useLocalSearchParams<{ communityId?: string; communityName?: string }>();
  const { setCategory, setCommunity, resetPollData } = useCreatePoll();

  React.useEffect(() => {
    mixpanel.track('Create Poll Started');
    if (communityId) {
      setCommunity(communityId, communityName || null);
    }
  }, [communityId, communityName]);

  const handleClose = () => {
    resetPollData();
    router.replace('/(tabs)');
  };

  const handleCategorySelect = (categoryId: string) => {
    setCategory(categoryId);
    router.push('/create/upload-photo');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={handleClose}
          activeOpacity={0.7}
        >
          <IconSymbol size={24} name="xmark" color={BrandColors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Выберите категорию</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.stepText}>Шаг 1/4</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title}>К какой теме относится ваш вопрос?</Text>

        {/* Category Grid */}
        <FlatList
          data={CATEGORIES}
          renderItem={({ item }) => (
            <CategoryCard category={item} onPress={handleCategorySelect} />
          )}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={styles.gridContainer}
          showsVerticalScrollIndicator={false}
        />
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerRight: {
    width: 60,
    alignItems: 'flex-end',
  },
  stepText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  gridContainer: {
    paddingBottom: 20,
  },
});
