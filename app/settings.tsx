import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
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
  const { user, logout, refreshUser } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [nickname, setNickname] = useState(user?.username || '');
  const [hideEmail, setHideEmail] = useState(user?.hideEmail ?? false);
  const [isSaving, setIsSaving] = useState(false);
  const [gender, setGender] = useState<string | null>(user?.gender || null);
  const [birthDate, setBirthDate] = useState<Date | null>(
    user?.birthDate ? new Date(user.birthDate) : null
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateText, setDateText] = useState(
    birthDate
      ? `${birthDate.getDate().toString().padStart(2, '0')}.${(birthDate.getMonth() + 1).toString().padStart(2, '0')}.${birthDate.getFullYear()}`
      : ''
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [allowMessages, setAllowMessages] = useState(user?.allowMessages ?? true);

  const handleChangeAvatar = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Нужно разрешение', 'Разрешите доступ к галерее в настройках');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled || result.assets.length === 0) return;

      setIsUploadingAvatar(true);
      const uri = result.assets[0].uri;
      const filename = `avatar-${Date.now()}.jpg`;
      const uploaded = await api.uploadImageViaProxy(uri, filename);
      await api.updateProfile({ avatar: uploaded.publicUrl });
      await refreshUser();
    } catch (error: any) {
      Alert.alert('Ошибка', 'Не удалось загрузить фото');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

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
        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Профиль</Text>

          {/* Avatar */}
          <TouchableOpacity
            style={styles.avatarSection}
            onPress={handleChangeAvatar}
            disabled={isUploadingAvatar}
            activeOpacity={0.7}
          >
            <View style={styles.avatarWrapper}>
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.settingsAvatar} />
              ) : (
                <View style={styles.settingsAvatarPlaceholder}>
                  <Ionicons name="person" size={32} color={BrandColors.gray} />
                </View>
              )}
              <View style={styles.avatarCameraBadge}>
                {isUploadingAvatar ? (
                  <ActivityIndicator size="small" color={BrandColors.white} />
                ) : (
                  <Ionicons name="camera" size={14} color={BrandColors.white} />
                )}
              </View>
            </View>
            <Text style={styles.changeAvatarText}>
              {isUploadingAvatar ? 'Загрузка...' : 'Изменить фото'}
            </Text>
          </TouchableOpacity>

          <View style={styles.nicknameContainer}>
            <View style={styles.nicknameInputRow}>
              <TextInput
                style={styles.nicknameInput}
                value={nickname}
                onChangeText={setNickname}
                placeholder="Ваш никнейм"
                placeholderTextColor={BrandColors.gray}
                maxLength={20}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
                onPress={async () => {
                  if (!nickname.trim()) {
                    Alert.alert('Ошибка', 'Никнейм не может быть пустым');
                    return;
                  }
                  setIsSaving(true);
                  try {
                    await api.updateProfile({ username: nickname.trim(), hideEmail });
                    await refreshUser();
                    Alert.alert('Готово', 'Профиль обновлён');
                  } catch (error: any) {
                    const msg = error?.response?.data?.message || error.message || 'Не удалось сохранить';
                    const display = msg === 'Username already taken' ? 'Этот никнейм уже занят' : msg;
                    Alert.alert('Ошибка', display);
                  } finally {
                    setIsSaving(false);
                  }
                }}
                activeOpacity={0.7}
                disabled={isSaving}
              >
                <Text style={styles.saveButtonText}>{isSaving ? '...' : 'Сохранить'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={[styles.settingItem, { marginTop: 8 }]}>
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="person.fill.questionmark" color={BrandColors.white} />
              <Text style={styles.settingText}>Анонимный режим</Text>
            </View>
            <Switch
              value={hideEmail}
              onValueChange={(value) => {
                setHideEmail(value);
                api.updateProfile({ hideEmail: value }).then(() => refreshUser());
              }}
              trackColor={{ false: '#3e3e3e', true: BrandColors.primary }}
              thumbColor={BrandColors.white}
              ios_backgroundColor="#3e3e3e"
            />
          </View>
        </View>

        {/* Personal Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Личная информация</Text>

          {/* Gender */}
          <Text style={styles.fieldLabel}>Пол</Text>
          <View style={styles.genderRow}>
            {[
              { key: 'male', label: 'Мужской' },
              { key: 'female', label: 'Женский' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.genderOption,
                  gender === opt.key && styles.genderOptionActive,
                ]}
                onPress={() => {
                  const newGender = gender === opt.key ? null : opt.key;
                  setGender(newGender);
                  api.updateProfile({ gender: newGender }).then(() => refreshUser());
                }}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.genderOptionText,
                    gender === opt.key && styles.genderOptionTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Birth Date */}
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Дата рождения</Text>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => {
              if (!showDatePicker) {
                setDateText(
                  birthDate
                    ? `${birthDate.getDate().toString().padStart(2, '0')}.${(birthDate.getMonth() + 1).toString().padStart(2, '0')}.${birthDate.getFullYear()}`
                    : ''
                );
              }
              setShowDatePicker(!showDatePicker);
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.dateButtonText}>
              {birthDate
                ? birthDate.toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
                : 'Указать дату рождения'}
            </Text>
            <IconSymbol
              size={20}
              name={showDatePicker ? 'chevron.up' : 'chevron.down'}
              color={BrandColors.gray}
            />
          </TouchableOpacity>
          {showDatePicker && (
            <View style={styles.datePickerContainer}>
              <TextInput
                style={styles.dateInput}
                placeholder="ДД.ММ.ГГГГ"
                placeholderTextColor={BrandColors.gray}
                value={dateText}
                keyboardType="numeric"
                maxLength={10}
                autoFocus
                onChangeText={(val) => {
                  let cleaned = val.replace(/[^\d]/g, '');
                  if (cleaned.length > 2) cleaned = cleaned.slice(0, 2) + '.' + cleaned.slice(2);
                  if (cleaned.length > 5) cleaned = cleaned.slice(0, 5) + '.' + cleaned.slice(5);
                  if (cleaned.length > 10) cleaned = cleaned.slice(0, 10);
                  setDateText(cleaned);

                  if (cleaned.length === 10) {
                    const [day, month, year] = cleaned.split('.').map(Number);
                    const date = new Date(year, month - 1, day);
                    if (!isNaN(date.getTime()) && date < new Date()) {
                      setBirthDate(date);
                      api.updateProfile({ birthDate: date.toISOString() })
                        .then(() => refreshUser());
                      setShowDatePicker(false);
                    }
                  }
                }}
              />
            </View>
          )}
        </View>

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
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <IconSymbol size={24} name="envelope.fill" color={BrandColors.white} />
              <Text style={styles.settingText}>Разрешить сообщения</Text>
            </View>
            <Switch
              value={allowMessages}
              onValueChange={(value) => {
                setAllowMessages(value);
                api.updateProfile({ allowMessages: value }).then(() => refreshUser());
              }}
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
    fontSize: 13,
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
    fontSize: 13,
    color: BrandColors.gray,
    textAlign: 'center',
    marginTop: 16,
  },
  nicknameContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  nicknameInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nicknameInput: {
    flex: 1,
    fontSize: 16,
    color: BrandColors.white,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
  },
  saveButton: {
    backgroundColor: BrandColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: BrandColors.white,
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
    fontSize: 16,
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
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: BrandColors.gray,
    marginBottom: 8,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  genderOptionActive: {
    backgroundColor: BrandColors.primary,
  },
  genderOptionText: {
    fontSize: 13,
    color: BrandColors.gray,
    fontWeight: '500',
  },
  genderOptionTextActive: {
    color: BrandColors.white,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dateButtonText: {
    fontSize: 16,
    color: BrandColors.white,
  },
  datePickerContainer: {
    marginTop: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 4,
  },
  dateInput: {
    fontSize: 16,
    color: BrandColors.white,
    padding: 12,
    textAlign: 'center',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  settingsAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  settingsAvatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: BrandColors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: BrandColors.dark,
  },
  changeAvatarText: {
    fontSize: 13,
    color: BrandColors.primary,
    fontWeight: '500',
  },
});
