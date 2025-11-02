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
} from 'react-native'
import { router } from 'expo-router'
import { api } from '@/lib/api'
import { BrandColors } from '@/constants/theme'

export default function PhoneInputScreen() {
  const [phone, setPhone] = useState('+7')
  const [isLoading, setIsLoading] = useState(false)

  const formatPhone = (text: string) => {
    // Ensure phone always starts with +7
    let formatted = text
    if (!formatted.startsWith('+7')) {
      formatted = '+7' + formatted.replace(/^\+?7?/, '')
    }
    // Remove all non-digits except the leading +
    formatted = '+7' + formatted.slice(2).replace(/\D/g, '')
    // Limit to 12 characters (+7XXXXXXXXXX)
    return formatted.slice(0, 12)
  }

  const handlePhoneChange = (text: string) => {
    setPhone(formatPhone(text))
  }

  const isValidPhone = (phoneNumber: string) => {
    // Russian phone format: +7XXXXXXXXXX (12 characters total)
    return /^\+7\d{10}$/.test(phoneNumber)
  }

  const handleSendCode = async () => {
    if (!isValidPhone(phone)) {
      Alert.alert('Ошибка', 'Введите корректный номер телефона')
      return
    }

    setIsLoading(true)
    try {
      await api.sendCode({ phone })
      // Navigate to code verification screen
      router.push({
        pathname: '/auth/code-verification',
        params: { phone },
      })
    } catch (error) {
      Alert.alert('Ошибка', error instanceof Error ? error.message : 'Не удалось отправить код')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>PhotoWite</Text>
          <Text style={styles.subtitle}>Авторизация по номеру телефона</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Номер телефона</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={handlePhoneChange}
            placeholder="+7XXXXXXXXXX"
            placeholderTextColor={BrandColors.grayLight}
            keyboardType="phone-pad"
            autoFocus
            editable={!isLoading}
          />

          <TouchableOpacity
            style={[styles.button, !isValidPhone(phone) && styles.buttonDisabled]}
            onPress={handleSendCode}
            disabled={!isValidPhone(phone) || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={BrandColors.white} />
            ) : (
              <Text style={styles.buttonText}>Получить код</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.hint}>
            На указанный номер будет отправлен код подтверждения
          </Text>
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
    fontSize: 36,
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
    fontSize: 14,
    color: BrandColors.white,
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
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
    marginBottom: 16,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: BrandColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  hint: {
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
  },
})
