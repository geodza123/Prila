import { Tabs, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import BottomTabBar from '@/components/BottomTabBar';
import { useAuth } from '@/contexts/AuthContext';
import { BrandColors } from '@/constants/theme';

export default function TabLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BrandColors.dark }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  // Don't render tabs if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <Tabs
      tabBar={(props) => <BottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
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
          title: 'Мои опросы',
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: '',
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Избранное',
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
