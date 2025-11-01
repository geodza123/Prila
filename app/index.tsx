import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { BrandColors } from '@/constants/theme';
import AgeConfirmationModal from '@/components/AgeConfirmationModal';

export default function WelcomeScreen() {
  const router = useRouter();
  const [showAgeModal, setShowAgeModal] = useState(false);

  const handleAppleSignIn = () => {
    // Show age confirmation modal first
    setShowAgeModal(true);
    // TODO: Implement Apple Sign-In SDK after age confirmation
  };

  const handleGoogleSignIn = () => {
    // Show age confirmation modal first
    setShowAgeModal(true);
    // TODO: Implement Google Sign-In SDK after age confirmation
  };

  const handlePhoneSignIn = () => {
    // Show age confirmation modal first
    setShowAgeModal(true);
  };

  const handleAgeConfirmed = () => {
    // Close modal
    setShowAgeModal(false);
    // Navigate to main feed
    router.push('/(tabs)');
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
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>PhotoVote</Text>
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        <Text style={styles.title}>Мир мнений ждёт тебя</Text>
      </View>

      {/* Buttons Section */}
      <View style={styles.buttonsContainer}>
        {/* Apple Sign-In Button */}
        {Platform.OS === 'ios' && (
          <TouchableOpacity
            style={styles.appleButton}
            onPress={handleAppleSignIn}
            activeOpacity={0.8}
          >
            <Text style={styles.appleButtonText}>Продолжить с Apple</Text>
          </TouchableOpacity>
        )}

        {/* Google Sign-In Button */}
        <TouchableOpacity
          style={styles.googleButton}
          onPress={handleGoogleSignIn}
          activeOpacity={0.8}
        >
          <Text style={styles.googleButtonText}>Продолжить с Google</Text>
        </TouchableOpacity>

        {/* Phone Sign-In Button */}
        <TouchableOpacity
          style={styles.phoneButton}
          onPress={handlePhoneSignIn}
          activeOpacity={0.8}
        >
          <Text style={styles.phoneButtonText}>Войти по номеру телефона</Text>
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
  logoContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: BrandColors.white,
    letterSpacing: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: BrandColors.white,
    textAlign: 'center',
    lineHeight: 36,
  },
  buttonsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 12,
  },
  appleButton: {
    backgroundColor: BrandColors.black,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: BrandColors.white,
  },
  appleButtonText: {
    color: BrandColors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  googleButton: {
    backgroundColor: BrandColors.white,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  googleButtonText: {
    color: BrandColors.black,
    fontSize: 16,
    fontWeight: '600',
  },
  phoneButton: {
    backgroundColor: 'transparent',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: BrandColors.primary,
  },
  phoneButtonText: {
    color: BrandColors.primary,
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
