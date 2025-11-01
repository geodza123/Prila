import { Stack } from 'expo-router';
import React from 'react';

export default function CreateLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: 'card',
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="select-category" />
      <Stack.Screen name="upload-photo" />
      <Stack.Screen name="poll-details" />
      <Stack.Screen name="preview" />
    </Stack>
  );
}
