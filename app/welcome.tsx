import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';
import AgeConfirmationModal from '@/components/AgeConfirmationModal';

export default function WelcomeScreen() {
  const router = useRouter();
  const [showAgeModal, setShowAgeModal] = useState(false);

  const handlePhoneSignIn = () => {
    // Show age confirmation modal first
    setShowAgeModal(true);
  };

  const handleAgeConfirmed = () => {
    // Close modal
    setShowAgeModal(false);
    // Navigate to phone auth
    router.push('/auth/phone-input');
  };

  const handleTermsPress = () => {
    // TODO: Open WebView with Terms of Service
    console.log('Terms of Service');
  };

  const handlePrivacyPress = () => {
    // TODO: Open WebView with Privacy Policy
    console.log('Privacy Policy');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Logo Section */}
      <View style={styles.content}>
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>Мир мнений ждёт тебя</Text>
      </View>

      {/* Buttons Section */}
      <View style={styles.buttonsContainer}>
        {/* Phone Sign-In Button */}
        <TouchableOpacity
          style={styles.phoneButton}
          onPress={handlePhoneSignIn}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <FontAwesome name="phone" size={24} color={BrandColors.white} />
            <Text style={styles.phoneButtonText}>Войти по номеру телефона</Text>
          </View>
        </TouchableOpacity>

        {/* Legal Text */}
        <View style={styles.legalContainer}>
          <Text style={styles.legalText}>
            Продолжая, вы соглашаетесь с{' '}
            <Text style={styles.link} onPress={handleTermsPress}>
              Условиями использования
            </Text>
            {' '}и{' '}
            <Text style={styles.link} onPress={handlePrivacyPress}>
              Политикой конфиденциальности
            </Text>
            .
          </Text>
        </View>
      </View>

      {/* Age Confirmation Modal */}
      <AgeConfirmationModal
        visible={showAgeModal}
        onConfirm={handleAgeConfirmed}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrandColors.dark,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  logo: {
    width: 200,
    height: 200,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
    lineHeight: 32,
  },
  buttonsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  phoneButton: {
    backgroundColor: BrandColors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  phoneButtonText: {
    color: BrandColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  legalContainer: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legalText: {
    fontSize: 12,
    color: BrandColors.gray,
    textAlign: 'center',
    lineHeight: 18,
  },
  link: {
    color: BrandColors.primary,
    textDecorationLine: 'underline',
  },
});
