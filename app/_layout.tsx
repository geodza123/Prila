import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import { TourMeasurementsProvider } from '@/contexts/TourMeasurementsContext';
import { TourProvider } from '@/contexts/TourContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { mixpanel } from '@/lib/mixpanel';
import { queryClient } from '@/lib/queryClient';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

const defaultErrorHandler = (global as any).ErrorUtils?.getGlobalHandler?.();

if ((global as any).ErrorUtils) {
  (global as any).ErrorUtils.setGlobalHandler((error: Error, isFatal: boolean) => {
    mixpanel.trackError(error, isFatal, { type: 'Global JS Error' });
    if (defaultErrorHandler) {
      defaultErrorHandler(error, isFatal);
    }
  });
}

function RootNavigator() {
  const colorScheme = useColorScheme();
  usePushNotifications();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TourMeasurementsProvider>
          <AuthProvider>
            <TourProvider>
              <RootNavigator />
            </TourProvider>
          </AuthProvider>
        </TourMeasurementsProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
