import { Stack } from 'expo-router';
import React from 'react';
import { CreatePollProvider } from '@/contexts/CreatePollContext';

export default function CreateLayout() {
  return (
    <CreatePollProvider>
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
    </CreatePollProvider>
  );
}
