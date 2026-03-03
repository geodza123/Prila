import BottomTabBar from '@/components/BottomTabBar';
import TourOverlay from '@/components/TourOverlay';
import { BrandColors } from '@/constants/theme';
import { useAuth } from '@/contexts/AuthContext';
import { useTour } from '@/contexts/TourContext';
import { Redirect, Tabs } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function TabLayout() {
  const { isAuthenticated, isLoading, isNewUser, clearNewUser } = useAuth();
  const { startTour } = useTour();
  const tourStarted = useRef(false);

  // Запускаем тур один раз при входе нового пользователя
  useEffect(() => {
    if (isNewUser && !tourStarted.current) {
      tourStarted.current = true;
      clearNewUser();
      // Небольшая задержка чтобы UI успел отрисоваться
      setTimeout(() => startTour(), 500);
    }
  }, [isNewUser]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BrandColors.dark }}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/welcome" />;
  }

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        tabBar={(props) => <BottomTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: BrandColors.dark },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Лента' }} />
        <Tabs.Screen name="my-polls" options={{ title: 'Опросы' }} />
        <Tabs.Screen name="create" options={{ title: 'Создать' }} />
        <Tabs.Screen name="favorites" options={{ href: null }} />
        <Tabs.Screen name="messages" options={{ title: 'Чаты' }} />
        <Tabs.Screen name="profile" options={{ title: 'Профиль' }} />
      </Tabs>

      {/* Тур рендерится поверх всего контента вкладок */}
      <TourOverlay />
    </View>
  );
}
