import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';

export default function CreateScreen() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to category selection screen
    router.replace('/create/select-category');
  }, []);

  return <View />;
}
