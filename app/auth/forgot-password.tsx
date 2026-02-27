import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ForgotPasswordScreen() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [emailSent, setEmailSent] = useState(false);

    const isValidEmail = (emailValue: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
    };

    const handleResetPassword = async () => {
        if (!isValidEmail(email)) {
            Alert.alert('Ошибка', 'Введите корректный email');
            return;
        }

        setIsLoading(true);
        try {
            // TODO: Call API to send password reset email when backend endpoint is ready
            // await api.requestPasswordReset(email);

            // Simulate API call
            await new Promise((resolve) => setTimeout(resolve, 1500));

            setEmailSent(true);
            Alert.alert(
                'Письмо отправлено',
                'Проверьте вашу почту. Мы отправили инструкции по восстановлению пароля.',
                [
                    {
                        text: 'OK',
                        onPress: () => router.back(),
                    },
                ]
            );
        } catch (error) {
            Alert.alert(
                'Ошибка',
                error instanceof Error ? error.message : 'Не удалось отправить письмо. Попробуйте снова.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        router.back();
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={handleBack}
                        activeOpacity={0.7}
                    >
                        <IconSymbol size={24} name="chevron.left" color={BrandColors.white} />
                    </TouchableOpacity>
                </View>

                {/* Content */}
                <View style={styles.content}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.title}>Восстановление пароля</Text>
                        <Text style={styles.subtitle}>
                            Введите email, который вы использовали при регистрации. Мы отправим вам инструкции по
                            восстановлению пароля.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.label}>Эл. почта</Text>
                        <TextInput
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="ваша@почта.com"
                            placeholderTextColor={BrandColors.grayLight}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoCorrect={false}
                            autoFocus
                            editable={!isLoading}
                        />

                        <TouchableOpacity
                            style={[styles.button, (!isValidEmail(email) || isLoading) && styles.buttonDisabled]}
                            onPress={handleResetPassword}
                            disabled={!isValidEmail(email) || isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={BrandColors.white} />
                            ) : (
                                <Text style={styles.buttonText}>Отправить инструкции</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Вспомнили пароль?</Text>
                            <TouchableOpacity onPress={handleBack}>
                                <Text style={styles.linkText}>Войти</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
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
    keyboardView: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    titleContainer: {
        marginBottom: 40,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: BrandColors.white,
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 16,
        color: BrandColors.grayLight,
        lineHeight: 22,
    },
    form: {
        width: '100%',
    },
    label: {
        fontSize: 13,
        color: BrandColors.white,
        marginBottom: 8,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: BrandColors.white,
        borderWidth: 1,
        borderColor: '#333',
        marginBottom: 24,
    },
    button: {
        backgroundColor: BrandColors.primary,
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginBottom: 24,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        color: BrandColors.white,
        fontSize: 16,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    footerText: {
        fontSize: 13,
        color: BrandColors.gray,
    },
    linkText: {
        color: BrandColors.primary,
        fontSize: 13,
        fontWeight: '500',
    },
});
