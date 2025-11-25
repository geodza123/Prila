import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useCreatePoll, AnswerType } from '@/contexts/CreatePollContext';

export default function PollDetailsScreen() {
  const router = useRouter();
  const {
    pollData,
    setQuestion,
    setAnswerType,
    setOptions,
    setScale,
  } = useCreatePoll();

  const [localQuestion, setLocalQuestion] = useState(pollData.question);
  const [localAnswerType, setLocalAnswerType] = useState<AnswerType>(pollData.answerType);
  const [localOptions, setLocalOptions] = useState(pollData.options);
  const [localScaleFrom, setLocalScaleFrom] = useState(pollData.scaleFrom.toString());
  const [localScaleTo, setLocalScaleTo] = useState(pollData.scaleTo.toString());
  const [isValid, setIsValid] = useState(false);

  const maxQuestionLength = 120;

  useEffect(() => {
    validateForm();
  }, [localQuestion, localAnswerType, localOptions, localScaleFrom, localScaleTo]);

  const validateForm = () => {
    let valid = false;

    if (localQuestion.trim().length > 0) {
      if (localAnswerType === 'options') {
        const filledOptions = localOptions.filter(opt => opt.trim().length > 0);
        valid = filledOptions.length >= 2;
      } else if (localAnswerType === 'scale') {
        const from = parseInt(localScaleFrom);
        const to = parseInt(localScaleTo);
        valid = !isNaN(from) && !isNaN(to) && from < to;
      } else if (localAnswerType === 'yesno') {
        valid = true;
      }
    }

    setIsValid(valid);
  };

  const handleBack = () => {
    router.back();
  };

  const handleNext = () => {
    if (isValid) {
      // Save to context
      setQuestion(localQuestion);
      setAnswerType(localAnswerType);
      setOptions(localOptions);
      setScale(parseInt(localScaleFrom), parseInt(localScaleTo));

      router.push('/create/preview');
    }
  };

  const handleAddOption = () => {
    if (localOptions.length < 4) {
      setLocalOptions([...localOptions, '']);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...localOptions];
    newOptions[index] = value;
    setLocalOptions(newOptions);
  };

  const handleRemoveOption = (index: number) => {
    if (localOptions.length > 2) {
      const newOptions = localOptions.filter((_, i) => i !== index);
      setLocalOptions(newOptions);
    }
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
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Детали опроса</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.stepText}>Шаг 3/4</Text>
        </View>
      </View>

      {/* Content */}
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Question Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Ваш вопрос</Text>
            <TextInput
              style={styles.questionInput}
              placeholder="Введите ваш вопрос..."
              placeholderTextColor={BrandColors.gray}
              value={localQuestion}
              onChangeText={setLocalQuestion}
              maxLength={maxQuestionLength}
              multiline
            />
            <Text style={styles.charCounter}>
              {localQuestion.length}/{maxQuestionLength}
            </Text>
          </View>

          {/* Answer Type Selector */}
          <View style={styles.section}>
            <Text style={styles.label}>Тип ответа</Text>
            <View style={styles.answerTypeContainer}>
              <TouchableOpacity
                style={[
                  styles.answerTypeButton,
                  localAnswerType === 'options' && styles.answerTypeButtonActive,
                ]}
                onPress={() => setLocalAnswerType('options')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.answerTypeText,
                    localAnswerType === 'options' && styles.answerTypeTextActive,
                  ]}
                >
                  Варианты
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.answerTypeButton,
                  localAnswerType === 'yesno' && styles.answerTypeButtonActive,
                ]}
                onPress={() => setLocalAnswerType('yesno')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.answerTypeText,
                    localAnswerType === 'yesno' && styles.answerTypeTextActive,
                  ]}
                >
                  Да / Нет
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.answerTypeButton,
                  localAnswerType === 'scale' && styles.answerTypeButtonActive,
                ]}
                onPress={() => setLocalAnswerType('scale')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.answerTypeText,
                    localAnswerType === 'scale' && styles.answerTypeTextActive,
                  ]}
                >
                  Шкала
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Options Container */}
          {localAnswerType === 'options' && (
            <View style={styles.section}>
              <Text style={styles.label}>Варианты ответов</Text>
              {localOptions.map((option, index) => (
                <View key={index} style={styles.optionRow}>
                  <TextInput
                    style={styles.optionInput}
                    placeholder={`Вариант ${index + 1}`}
                    placeholderTextColor={BrandColors.gray}
                    value={option}
                    onChangeText={(value) => handleOptionChange(index, value)}
                  />
                  {localOptions.length > 2 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => handleRemoveOption(index)}
                      activeOpacity={0.7}
                    >
                      <IconSymbol size={20} name="minus.circle" color="#FF3B30" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              {localOptions.length < 4 && (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddOption}
                  activeOpacity={0.7}
                >
                  <IconSymbol size={20} name="plus.circle" color={BrandColors.primary} />
                  <Text style={styles.addButtonText}>Добавить вариант</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Scale Configuration */}
          {localAnswerType === 'scale' && (
            <View style={styles.section}>
              <Text style={styles.label}>Настройка шкалы</Text>
              <View style={styles.scaleContainer}>
                <View style={styles.scaleInputContainer}>
                  <Text style={styles.scaleLabel}>От</Text>
                  <TextInput
                    style={styles.scaleInput}
                    placeholder="1"
                    placeholderTextColor={BrandColors.gray}
                    value={localScaleFrom}
                    onChangeText={setLocalScaleFrom}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.scaleSeparator} />
                <View style={styles.scaleInputContainer}>
                  <Text style={styles.scaleLabel}>До</Text>
                  <TextInput
                    style={styles.scaleInput}
                    placeholder="10"
                    placeholderTextColor={BrandColors.gray}
                    value={localScaleTo}
                    onChangeText={setLocalScaleTo}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>
          )}

          {/* Yes/No Notice */}
          {localAnswerType === 'yesno' && (
            <View style={styles.section}>
              <View style={styles.noticeContainer}>
                <IconSymbol size={20} name="info.circle" color={BrandColors.primary} />
                <Text style={styles.noticeText}>
                  Будут автоматически добавлены варианты "Да" и "Нет"
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Next Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.nextButton, !isValid && styles.nextButtonDisabled]}
            onPress={handleNext}
            disabled={!isValid}
            activeOpacity={0.8}
          >
            <Text style={[styles.nextButtonText, !isValid && styles.nextButtonTextDisabled]}>
              Далее
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 28,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
    marginBottom: 12,
  },
  questionInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: BrandColors.white,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  charCounter: {
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'right',
    marginTop: 8,
  },
  answerTypeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  answerTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  answerTypeButtonActive: {
    backgroundColor: BrandColors.primary,
    borderColor: BrandColors.primary,
  },
  answerTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.gray,
  },
  answerTypeTextActive: {
    color: BrandColors.white,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  optionInput: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: BrandColors.white,
  },
  removeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: BrandColors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.primary,
  },
  scaleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scaleInputContainer: {
    flex: 1,
  },
  scaleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.gray,
    marginBottom: 8,
  },
  scaleInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: BrandColors.white,
    textAlign: 'center',
  },
  scaleSeparator: {
    width: 20,
    height: 2,
    backgroundColor: BrandColors.gray,
    marginTop: 24,
  },
  noticeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    borderRadius: 12,
    padding: 16,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    color: BrandColors.white,
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  nextButton: {
    backgroundColor: BrandColors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    backgroundColor: '#333333',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  nextButtonTextDisabled: {
    color: '#666666',
  },
});
