import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AntDesign, FontAwesome, Ionicons } from '@expo/vector-icons';
import { BrandColors } from '@/constants/theme';
import AgeConfirmationModal from '@/components/AgeConfirmationModal';
import { useAuth } from '@/contexts/AuthContext';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [showAgeModal, setShowAgeModal] = useState(false);

  // Redirect to tabs when authenticated
  React.useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isAuthenticated]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  // If authenticated, show loading while navigating
  if (isAuthenticated) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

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
            <View style={styles.buttonContent}>
              <Ionicons name="logo-apple" size={24} color={BrandColors.white} />
              <Text style={styles.appleButtonText}>Продолжить с Apple</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Google Sign-In Button */}
        <TouchableOpacity
          style={styles.googleButton}
          onPress={handleGoogleSignIn}
          activeOpacity={0.8}
        >
          <View style={styles.buttonContent}>
            <Ionicons name="logo-google" size={24} color="#4285F4" />
            <Text style={styles.googleButtonText}>Продолжить с Google</Text>
          </View>
        </TouchableOpacity>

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
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  appleButton: {
    backgroundColor: BrandColors.black,
    height: 56,
    borderRadius: 12,
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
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
    justifyContent: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
  },
  googleButtonText: {
    color: BrandColors.black,
    fontSize: 16,
    fontWeight: '600',
  },
  phoneButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    height: 56,
    borderRadius: 12,
    justifyContent: 'flex-start',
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
