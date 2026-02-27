import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useCreatePrediction } from '@/hooks/usePredictions';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function CreatePredictionScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const createMutation = useCreatePrediction();

    const [title, setTitle] = useState('');
    const [options, setOptions] = useState(['', '']);
    const [deadlineDays, setDeadlineDays] = useState(3);

    const canSubmit = title.trim().length >= 5 && options.filter(o => o.trim()).length >= 2;

    const addOption = () => {
        if (options.length < 4) setOptions([...options, '']);
    };

    const removeOption = (index: number) => {
        if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
    };

    const updateOption = (index: number, text: string) => {
        const newOptions = [...options];
        newOptions[index] = text;
        setOptions(newOptions);
    };

    const handleSubmit = () => {
        if (!canSubmit) return;

        const validOptions = options.filter(o => o.trim());
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + deadlineDays);

        createMutation.mutate(
            {
                title: title.trim(),
                options: validOptions.map(o => o.trim()),
                deadline: deadline.toISOString(),
            },
            {
                onSuccess: () => {
                    Alert.alert('Готово!', 'Пари создано. С вас списано 20 XP.', [
                        { text: 'OK', onPress: () => router.back() },
                    ]);
                },
                onError: (err: any) => {
                    Alert.alert('Ошибка', err.message || 'Не удалось создать пари');
                },
            }
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Новое пари</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
                {/* Стоимость */}
                <View style={styles.costBanner}>
                    <Ionicons name="diamond" size={18} color="#fbbf24" />
                    <Text style={styles.costText}>Создание стоит <Text style={styles.costAmount}>20 XP</Text></Text>
                    <Text style={styles.costBalance}>У вас: {user?.xp || 0} XP</Text>
                </View>

                {/* Заголовок */}
                <View style={styles.section}>
                    <Text style={styles.label}>Вопрос</Text>
                    <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Что произойдёт?"
                        placeholderTextColor="#555"
                        multiline
                        maxLength={200}
                    />
                    <Text style={styles.charCount}>{title.length}/200</Text>
                </View>

                {/* Варианты */}
                <View style={styles.section}>
                    <Text style={styles.label}>Варианты ({options.length}/4)</Text>
                    {options.map((opt, i) => (
                        <View key={i} style={styles.optionRow}>
                            <View style={styles.optionBadge}>
                                <Text style={styles.optionBadgeText}>{String.fromCharCode(65 + i)}</Text>
                            </View>
                            <TextInput
                                style={styles.optionInput}
                                value={opt}
                                onChangeText={(text) => updateOption(i, text)}
                                placeholder={`Вариант ${String.fromCharCode(65 + i)}`}
                                placeholderTextColor="#555"
                                maxLength={80}
                            />
                            {options.length > 2 && (
                                <TouchableOpacity onPress={() => removeOption(i)} style={styles.removeBtn}>
                                    <Ionicons name="close-circle" size={22} color="#ef4444" />
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                    {options.length < 4 && (
                        <TouchableOpacity style={styles.addOptionBtn} onPress={addOption}>
                            <Ionicons name="add-circle-outline" size={20} color={BrandColors.primary} />
                            <Text style={styles.addOptionText}>Добавить вариант</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Дедлайн */}
                <View style={styles.section}>
                    <Text style={styles.label}>Дедлайн</Text>
                    <View style={styles.deadlineRow}>
                        {[1, 3, 7, 14, 30].map(days => (
                            <TouchableOpacity
                                key={days}
                                style={[styles.deadlineBtn, deadlineDays === days && styles.deadlineBtnActive]}
                                onPress={() => setDeadlineDays(days)}
                            >
                                <Text style={[styles.deadlineBtnText, deadlineDays === days && styles.deadlineBtnTextActive]}>
                                    {days === 1 ? '1 день' : days < 7 ? `${days} дня` : days === 7 ? '1 нед' : days === 14 ? '2 нед' : '1 мес'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Кнопка создания */}
                <TouchableOpacity
                    style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
                    onPress={handleSubmit}
                    disabled={!canSubmit || createMutation.isPending}
                >
                    <Text style={styles.submitBtnText}>
                        {createMutation.isPending ? 'Создание...' : 'Создать пари — 20 XP'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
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
        paddingTop: 56,
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: 'rgba(10,10,10,0.95)',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    scrollView: {
        flex: 1,
    },
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    costBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderRadius: 14,
        padding: 14,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(251, 191, 36, 0.2)',
    },
    costText: {
        color: '#fbbf24',
        fontSize: 14,
        flex: 1,
    },
    costAmount: {
        fontWeight: '700',
    },
    costBalance: {
        color: '#94a3b8',
        fontSize: 12,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        color: '#94a3b8',
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 14,
        padding: 16,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        minHeight: 60,
    },
    charCount: {
        color: '#555',
        fontSize: 12,
        textAlign: 'right',
        marginTop: 4,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    optionBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    optionBadgeText: {
        color: '#a78bfa',
        fontWeight: '700',
        fontSize: 14,
    },
    optionInput: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        padding: 14,
        color: '#fff',
        fontSize: 15,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    removeBtn: {
        padding: 4,
    },
    addOptionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    addOptionText: {
        color: BrandColors.primary,
        fontSize: 14,
        fontWeight: '500',
    },
    deadlineRow: {
        flexDirection: 'row',
        gap: 8,
    },
    deadlineBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
    },
    deadlineBtnActive: {
        borderColor: BrandColors.primary,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
    },
    deadlineBtnText: {
        color: '#94a3b8',
        fontSize: 12,
        fontWeight: '600',
    },
    deadlineBtnTextActive: {
        color: '#a78bfa',
    },
    submitBtn: {
        backgroundColor: BrandColors.primary,
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    submitBtnDisabled: {
        opacity: 0.4,
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
