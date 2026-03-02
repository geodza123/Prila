import BottomTabBar from '@/components/BottomTabBar';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function TabLayout() {
  const { isAuthenticated, isLoading, isNewUser, clearNewUser } = useAuth();

  // Show loading while checking initial auth
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BrandColors.dark }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  // Redirect to welcome if not authenticated
  if (!isAuthenticated) {
    return <Redirect href="/welcome" />;
  }

  // Онбординг для новых пользователей (после регистрации)
  if (isNewUser) {
    clearNewUser();
    return <Redirect href="/onboarding" />;
  }

  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: BrandColors.dark },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Лента',
        }}
      />
      <Tabs.Screen
        name="my-polls"
        options={{
          title: 'Опросы',
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Создать',
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Чаты',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Профиль',
        }}
      />
    </Tabs>
  );
}
