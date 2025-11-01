import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PieChart } from 'react-native-chart-kit';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Mock data
const MOCK_POLL_DATA = {
  id: '1',
  question: 'Какой цвет дисков лучше?',
  image: 'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=800',
  totalVotes: 258,
  status: 'active' as const,
  timeRemaining: '12 часов',
  options: [
    { id: '1', text: 'Черные', votes: 201, percentage: 78 },
    { id: '2', text: 'Серебристые', votes: 35, percentage: 14 },
    { id: '3', text: 'Золотые', votes: 15, percentage: 6 },
    { id: '4', text: 'Хромированные', votes: 7, percentage: 2 },
  ],
  demographics: {
    gender: [
      { name: 'Мужчины', population: 65, color: '#8B5CF6', legendFontColor: '#FFFFFF' },
      { name: 'Женщины', population: 35, color: '#EC4899', legendFontColor: '#FFFFFF' },
    ],
    age: [
      { name: '18-24', population: 40, color: '#8B5CF6', legendFontColor: '#FFFFFF' },
      { name: '25-34', population: 35, color: '#7C3AED', legendFontColor: '#FFFFFF' },
      { name: '35-44', population: 15, color: '#6D28D9', legendFontColor: '#FFFFFF' },
      { name: '45+', population: 10, color: '#5B21B6', legendFontColor: '#FFFFFF' },
    ],
  },
};

export default function PollResultsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const handleBack = () => {
    router.back();
  };

  const poll = MOCK_POLL_DATA;
  const winnerOption = poll.options[0]; // Assuming sorted by votes

  const chartConfig = {
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <IconSymbol size={24} name="chevron.left" color={BrandColors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Результаты опроса</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Poll Info */}
        <View style={styles.section}>
          <Image source={{ uri: poll.image }} style={styles.pollImage} />
          <Text style={styles.question}>{poll.question}</Text>
        </View>

        {/* Key Statistics */}
        <View style={styles.section}>
          <View style={styles.statsCard}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Всего голосов:</Text>
              <Text style={styles.statValue}>{poll.totalVotes}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>
                {poll.status === 'active'
                  ? `Завершится через ${poll.timeRemaining}`
                  : 'Опрос завершен'}
              </Text>
              {poll.status === 'active' && (
                <View style={styles.activeBadge}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeText}>Активен</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Results by Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Результаты по вариантам</Text>
          {poll.options.map((option, index) => {
            const isWinner = index === 0;
            return (
              <View
                key={option.id}
                style={[styles.resultItem, isWinner && styles.winnerResultItem]}
              >
                <View style={styles.resultHeader}>
                  <Text style={[styles.optionName, isWinner && styles.winnerOptionName]}>
                    {option.text}
                  </Text>
                  <View style={styles.resultStats}>
                    <Text style={[styles.percentage, isWinner && styles.winnerPercentage]}>
                      {option.percentage}%
                    </Text>
                    <Text style={styles.votesCount}>{option.votes} голосов</Text>
                  </View>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBar,
                      { width: `${option.percentage}%` },
                      isWinner && styles.winnerProgressBar,
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Demographics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Кто голосовал?</Text>

          {/* Gender Chart */}
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Пол</Text>
            <PieChart
              data={poll.demographics.gender}
              width={SCREEN_WIDTH - 40}
              height={200}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>

          {/* Age Chart */}
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Возраст</Text>
            <PieChart
              data={poll.demographics.age}
              width={SCREEN_WIDTH - 40}
              height={200}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
            />
          </View>
        </View>
      </ScrollView>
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
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  headerRight: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  pollImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  question: {
    fontSize: 24,
    fontWeight: '700',
    color: BrandColors.white,
    lineHeight: 32,
  },
  statsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 15,
    color: BrandColors.gray,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: BrandColors.white,
  },
  statDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 16,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BrandColors.primary,
  },
  activeText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: BrandColors.white,
    marginBottom: 16,
  },
  resultItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  winnerResultItem: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionName: {
    fontSize: 17,
    fontWeight: '600',
    color: BrandColors.white,
    flex: 1,
  },
  winnerOptionName: {
    color: BrandColors.primary,
  },
  resultStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  percentage: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
  },
  winnerPercentage: {
    color: BrandColors.primary,
  },
  votesCount: {
    fontSize: 13,
    color: BrandColors.gray,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 4,
  },
  winnerProgressBar: {
    backgroundColor: BrandColors.primary,
  },
  chartContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 16,
  },
});
