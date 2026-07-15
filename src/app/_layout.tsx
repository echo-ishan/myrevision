import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { AuthGuard } from '@/features/auth/auth-guard';
import { AuthProvider } from '@/features/auth/auth-context';
import {
  ThemePreferenceProvider,
  useThemePreference,
} from '@/features/theme/theme-context';
import { SpeechPreferenceProvider } from '@/features/speech/speech-preference-context';

SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <RootLayoutContent />
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}

function RootLayoutContent() {
  const { resolvedTheme } = useThemePreference();
  const colors = Colors[resolvedTheme];
  const navigationTheme = resolvedTheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider
      value={{
        ...navigationTheme,
        colors: {
          ...navigationTheme.colors,
          background: colors.background,
          border: colors.border,
          card: colors.backgroundElement,
          primary: colors.primary,
          text: colors.text,
        },
      }}>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <SpeechPreferenceProvider>
        <AuthProvider>
          <AuthGuard>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(auth)" />
              <Stack.Screen name="(app)" />
            </Stack>
          </AuthGuard>
          <AnimatedSplashOverlay />
        </AuthProvider>
      </SpeechPreferenceProvider>
    </ThemeProvider>
  );
}
