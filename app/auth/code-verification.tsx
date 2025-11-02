import React, { useState, useRef, useEffect } from 'react'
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
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { BrandColors } from '@/constants/theme'

export default function CodeVerificationScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>()
  const { login, isAuthenticated } = useAuth()
  const [code, setCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const inputRef = useRef<TextInput>(null)
  const isVerifying = useRef(false)

  // Navigate to tabs when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/(tabs)')
    }
  }, [isAuthenticated])

  const handleCodeChange = (text: string) => {
    // Only allow digits and limit to 6 characters
    const cleanedCode = text.replace(/\D/g, '').slice(0, 6)
    setCode(cleanedCode)

    // Auto-submit when 6 digits entered
    if (cleanedCode.length === 6) {
      handleVerify(cleanedCode)
    }
  }

  const handleVerify = async (verificationCode?: string) => {
    // Prevent multiple simultaneous verification attempts
    if (isVerifying.current) {
      console.log('Already verifying, skipping...')
      return
    }

    const codeToVerify = verificationCode || code

    if (codeToVerify.length !== 6) {
      Alert.alert('Ошибка', 'Введите 6-значный код')
      return
    }

    if (!phone) {
      Alert.alert('Ошибка', 'Номер телефона не указан')
      return
    }

    isVerifying.current = true
    setIsLoading(true)
    try {
      await login(phone, codeToVerify)
      // Navigation will happen automatically via useEffect above
    } catch (error) {
      Alert.alert('Ошибка', error instanceof Error ? error.message : 'Неверный код')
      setCode('')
      inputRef.current?.focus()
      isVerifying.current = false
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendCode = async () => {
    if (!phone) {
      Alert.alert('Ошибка', 'Номер телефона не указан')
      return
    }

    setIsResending(true)
    try {
      await api.sendCode({ phone })
      Alert.alert('Успешно', 'Код отправлен повторно')
      setCode('')
      inputRef.current?.focus()
    } catch (error) {
      Alert.alert('Ошибка', error instanceof Error ? error.message : 'Не удалось отправить код')
    } finally {
      setIsResending(false)
    }
  }

  const handleBack = () => {
    router.back()
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Введите код</Text>
          <Text style={styles.subtitle}>
            Код отправлен на номер{'\n'}
            <Text style={styles.phone}>{phone}</Text>
          </Text>
        </View>

        <View style={styles.form}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={code}
            onChangeText={handleCodeChange}
            placeholder="000000"
            placeholderTextColor={BrandColors.grayLight}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
            editable={!isLoading}
            textAlign="center"
          />

          <Text style={styles.hint}>
            В режиме разработки используйте код: 111111
          </Text>

          <TouchableOpacity
            style={[styles.button, code.length !== 6 && styles.buttonDisabled]}
            onPress={() => handleVerify()}
            disabled={code.length !== 6 || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={BrandColors.white} />
            ) : (
              <Text style={styles.buttonText}>Подтвердить</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <TouchableOpacity
              onPress={handleResendCode}
              disabled={isResending}
              style={styles.linkButton}
            >
              {isResending ? (
                <ActivityIndicator size="small" color={BrandColors.primary} />
              ) : (
                <Text style={styles.linkText}>Отправить код повторно</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={handleBack} style={styles.linkButton}>
              <Text style={styles.linkText}>Изменить номер телефона</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: BrandColors.white,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: BrandColors.grayLight,
    textAlign: 'center',
  },
  phone: {
    color: BrandColors.primary,
    fontWeight: '600',
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 20,
    fontSize: 32,
    color: BrandColors.white,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 12,
    letterSpacing: 8,
    fontWeight: '600',
  },
  hint: {
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'center',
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
    gap: 16,
  },
  linkButton: {
    alignItems: 'center',
    padding: 8,
  },
  linkText: {
    color: BrandColors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
})
