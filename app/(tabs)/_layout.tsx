import { Tabs, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator } from 'react-native';
import BottomTabBar from '@/components/BottomTabBar';
import { useAuth } from '@/contexts/AuthContext';
import { BrandColors } from '@/constants/theme';

export default function TabLayout() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const hasRedirected = useRef(false);

  // Redirect to welcome when logged out
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !hasRedirected.current) {
      hasRedirected.current = true;
      router.replace('/');
    }
    // Reset flag when authenticated
    if (isAuthenticated) {
      hasRedirected.current = false;
    }
  }, [isLoading, isAuthenticated]);

  // Show loading while checking auth
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BrandColors.dark }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  // If not authenticated, show loading while redirecting
  if (!isAuthenticated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BrandColors.dark }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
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
