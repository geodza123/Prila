import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface DeleteAccountModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

function DeleteAccountModal({ visible, onCancel, onConfirm }: DeleteAccountModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalIconContainer}>
            <IconSymbol size={48} name="exclamationmark.triangle.fill" color="#FF3B30" />
          </View>

          <Text style={styles.modalTitle}>Вы уверены?</Text>

          <Text style={styles.modalDescription}>
            Это действие необратимо. Все ваши данные будут удалены навсегда, включая опросы,
            голоса и статистику.
          </Text>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onCancel}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelButtonText}>Отмена</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.deleteButton]}
              onPress={onConfirm}
              activeOpacity={0.8}
            >
              <Text style={styles.deleteButtonText}>Удалить</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const handlePushToggle = (value: boolean) => {
    setPushEnabled(value);
    // TODO: Update push notification settings via API
    console.log('Push notifications:', value ? 'enabled' : 'disabled');
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    setShowDeleteModal(false);
    try {
      // Call API to delete account
      await api.deleteAccount();

      // Logout user and clear all data
      await logout();

      // Clear any cached data
      // The logout from AuthContext already clears the token
      // Additional cleanup can be added here if needed

      // Navigate to welcome screen
      router.replace('/welcome');

      // Show success message after navigation
      setTimeout(() => {
        Alert.alert('Аккаунт удален', 'Ваш аккаунт был успешно удален.');
      }, 500);
    } catch (error) {
      console.error('Error deleting account:', error);
      Alert.alert('Ошибка', 'Не удалось удалить аккаунт. Попробуйте снова.');
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handlePrivacyPolicy = () => {
    // TODO: Open WebView with privacy policy
    console.log('Opening Privacy Policy');
    Linking.openURL('https://example.com/privacy-policy');
  };

  const handleTermsOfService = () => {
    // TODO: Open WebView with terms of service
    console.log('Opening Terms of Service');
    Linking.openURL('https://example.com/terms-of-service');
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
        <Text style={styles.headerTitle}>Настройки</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Уведомления</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="bell.fill" color={BrandColors.white} />
              <Text style={styles.settingText}>Push-уведомления</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={handlePushToggle}
              trackColor={{ false: '#3e3e3e', true: BrandColors.primary }}
              thumbColor={BrandColors.white}
              ios_backgroundColor="#3e3e3e"
            />
          </View>
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Аккаунт</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleDeleteAccount}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="trash.fill" color="#FF3B30" />
              <Text style={[styles.settingText, styles.dangerText]}>Удалить аккаунт</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>
        </View>

        {/* Legal Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Юридическая информация</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={handlePrivacyPolicy}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="doc.text.fill" color={BrandColors.white} />
              <Text style={styles.settingText}>Политика конфиденциальности</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.settingItem}
            onPress={handleTermsOfService}
            activeOpacity={0.7}
          >
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="doc.text.fill" color={BrandColors.white} />
              <Text style={styles.settingText}>Условия использования</Text>
            </View>
            <IconSymbol size={20} name="chevron.right" color={BrandColors.gray} />
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <Text style={styles.versionText}>Версия приложения 1.0.0</Text>
      </ScrollView>

      <DeleteAccountModal
        visible={showDeleteModal}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
      />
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
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: BrandColors.gray,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  dangerText: {
    color: '#FF3B30',
  },
  divider: {
    height: 8,
  },
  versionText: {
    fontSize: 14,
    color: BrandColors.gray,
    textAlign: 'center',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#1A1A1A',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: BrandColors.white,
    textAlign: 'center',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 15,
    color: BrandColors.gray,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: BrandColors.white,
  },
});
