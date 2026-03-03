import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native'
import { router } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { BrandColors } from '@/constants/theme'

export default function RegisterScreen() {
  const { register } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const isValidEmail = (emailValue: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)
  }

  const isFormValid = () => {
    return (
      isValidEmail(email) &&
      password.length >= 6 &&
      password === confirmPassword
    )
  }

  const handleRegister = async () => {
    if (!isValidEmail(email)) {
      Alert.alert('Ошибка', 'Введите корректный email')
      return
    }

    if (password.length < 6) {
      Alert.alert('Ошибка', 'Пароль должен быть не менее 6 символов')
      return
    }

    if (password !== confirmPassword) {
      Alert.alert('Ошибка', 'Пароли не совпадают')
      return
    }

    setIsLoading(true)
    try {
      await register(email, password)
      // Тур запустится автоматически через isNewUser — дополнительный Alert не нужен
      router.replace('/(tabs)')
    } catch (error: any) {
      // HTTP 409 = email уже занят
      const is409 = error?.response?.status === 409
        || error?.status === 409
        || error?.message?.includes('already exists')
        || error?.message?.includes('409')
      if (is409) {
        Alert.alert(
          'Email уже занят',
          'Пользователь с таким email уже зарегистрирован. Войдите в аккаунт.',
          [
            { text: 'Войти', onPress: () => router.replace('/auth/login') },
            { text: 'Отмена', style: 'cancel' },
          ]
        )
      } else {
        Alert.alert('Ошибка', error?.message || 'Не удалось зарегистрироваться. Проверьте подключение.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const goToLogin = () => {
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>PhotoVote</Text>
            <Text style={styles.subtitle}>Создайте аккаунт</Text>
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

            <Text style={styles.label}>Пароль</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Минимум 6 символов"
              placeholderTextColor={BrandColors.grayLight}
              secureTextEntry
              autoCapitalize="none"
              editable={!isLoading}
            />

            <Text style={styles.label}>Подтвердите пароль</Text>
            <TextInput
              style={[
                styles.input,
                confirmPassword.length > 0 && password !== confirmPassword && styles.inputError
              ]}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Повторите пароль"
              placeholderTextColor={BrandColors.grayLight}
              secureTextEntry
              autoCapitalize="none"
              editable={!isLoading}
            />
            {confirmPassword.length > 0 && password !== confirmPassword && (
              <Text style={styles.errorText}>Пароли не совпадают</Text>
            )}

            <TouchableOpacity
              style={[styles.button, !isFormValid() && styles.buttonDisabled]}
              onPress={handleRegister}
              disabled={!isFormValid() || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={BrandColors.white} />
              ) : (
                <Text style={styles.buttonText}>Зарегистрироваться</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Уже есть аккаунт?</Text>
              <TouchableOpacity onPress={goToLogin}>
                <Text style={styles.linkText}>Войти</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: BrandColors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: BrandColors.grayLight,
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
    marginBottom: 16,
  },
  inputError: {
    borderColor: '#FF4444',
    marginBottom: 4,
  },
  errorText: {
    color: '#FF4444',
    fontSize: 13,
    marginBottom: 16,
  },
  button: {
    backgroundColor: BrandColors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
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
})
