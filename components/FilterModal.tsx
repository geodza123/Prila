import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: FilterOptions) => void;
}

export interface FilterOptions {
  sort: 'popular' | 'new' | 'trending';
  category: string | null;
  status: 'active' | 'completed' | 'all';
  officialOnly: boolean;
}

const CATEGORIES = [
  { id: 'all', name: 'Все категории' },
  { id: 'auto', name: 'Авто' },
  { id: 'fashion', name: 'Мода' },
  { id: 'interior', name: 'Интерьер' },
  { id: 'food', name: 'Еда' },
  { id: 'travel', name: 'Путешествия' },
  { id: 'tech', name: 'Технологии' },
  { id: 'sport', name: 'Спорт' },
  { id: 'pets', name: 'Питомцы' },
];

export default function FilterModal({ visible, onClose, onApply }: FilterModalProps) {
  const [sort, setSort] = useState<'popular' | 'new' | 'trending'>('popular');
  const [category, setCategory] = useState<string | null>(null);
  const [status, setStatus] = useState<'active' | 'completed' | 'all'>('all');
  const [officialOnly, setOfficialOnly] = useState(false);

  const handleApply = () => {
    onApply({ sort, category, status, officialOnly });
    onClose();
  };

  const handleReset = () => {
    setSort('popular');
    setCategory(null);
    setStatus('all');
    setOfficialOnly(false);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <BlurView intensity={80} tint="dark" style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
              <IconSymbol size={24} name="xmark" color={BrandColors.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Фильтры</Text>
            <TouchableOpacity onPress={handleReset} activeOpacity={0.7}>
              <Text style={styles.resetText}>Сбросить</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Сортировка */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Сортировка</Text>
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={[styles.option, sort === 'popular' && styles.optionActive]}
                  onPress={() => setSort('popular')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, sort === 'popular' && styles.optionTextActive]}>
                    Популярные
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.option, sort === 'new' && styles.optionActive]}
                  onPress={() => setSort('new')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, sort === 'new' && styles.optionTextActive]}>
                    Новые
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.option, sort === 'trending' && styles.optionActive]}
                  onPress={() => setSort('trending')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, sort === 'trending' && styles.optionTextActive]}>
                    Трендовые
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Категории */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Категория</Text>
              <View style={styles.categoryGrid}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryOption,
                      (category === cat.id || (cat.id === 'all' && !category)) &&
                        styles.categoryOptionActive,
                    ]}
                    onPress={() => setCategory(cat.id === 'all' ? null : cat.id)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.categoryText,
                        (category === cat.id || (cat.id === 'all' && !category)) &&
                          styles.categoryTextActive,
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Статус */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Статус опросов</Text>
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={[styles.option, status === 'all' && styles.optionActive]}
                  onPress={() => setStatus('all')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, status === 'all' && styles.optionTextActive]}>
                    Все
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.option, status === 'active' && styles.optionActive]}
                  onPress={() => setStatus('active')}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, status === 'active' && styles.optionTextActive]}>
                    Активные
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.option, status === 'completed' && styles.optionActive]}
                  onPress={() => setStatus('completed')}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[styles.optionText, status === 'completed' && styles.optionTextActive]}
                  >
                    Завершенные
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Официальные */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setOfficialOnly(!officialOnly)}
                activeOpacity={0.7}
              >
                <View style={styles.toggleLeft}>
                  <IconSymbol
                    size={24}
                    name="checkmark.seal.fill"
                    color={officialOnly ? BrandColors.primary : BrandColors.gray}
                  />
                  <Text style={styles.toggleText}>Только официальные</Text>
                </View>
                <View style={[styles.toggle, officialOnly && styles.toggleActive]}>
                  <View style={[styles.toggleThumb, officialOnly && styles.toggleThumbActive]} />
                </View>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Apply Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
              activeOpacity={0.8}
            >
              <Text style={styles.applyButtonText}>Применить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'rgba(26, 26, 26, 0.98)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: BrandColors.white,
  },
  resetText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  optionActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  optionTextActive: {
    color: BrandColors.white,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  categoryOptionActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  categoryTextActive: {
    color: BrandColors.white,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: BrandColors.primary,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: BrandColors.white,
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  footer: {
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  applyButton: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: BrandColors.white,
  },
});
