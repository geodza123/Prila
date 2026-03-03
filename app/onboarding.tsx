import { Redirect } from 'expo-router'

// Тур теперь встроен прямо в UI — см. components/TourOverlay.tsx
// Этот файл оставлен для обратной совместимости роутинга
export default function OnboardingScreen() {
    return <Redirect href="/(tabs)" />
}
