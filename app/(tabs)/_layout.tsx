import { Tabs } from 'expo-router';
import React from 'react';
import BottomTabBar from '@/components/BottomTabBar';

export default function TabLayout() {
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
        name="profile"
        options={{
          title: 'Профиль',
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          href: null, // Hide from tab bar
        }}
      />
    </Tabs>
  );
}
