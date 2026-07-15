import { useRouter, useSegments } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { useTheme } from '@/hooks/use-theme';

export function AuthGuard({ children }: { children: ReactNode }) {
  const { isLoading, session } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const rootSegment = segments[0];

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const isAuthRoute = rootSegment === '(auth)';

    if (!session && !isAuthRoute) {
      router.replace('/(auth)/login');
      return;
    }

    if (session && isAuthRoute) {
      router.replace('/');
    }
  }, [isLoading, rootSegment, router, session]);

  const isAuthRoute = rootSegment === '(auth)';
  const isRedirecting = (!session && !isAuthRoute) || (session && isAuthRoute);

  if (isLoading || isRedirecting) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <ActivityIndicator color={theme.primary} />
        <ThemedText type="small" themeColor="textSecondary">
          {isLoading ? 'Loading session' : 'Opening app'}
        </ThemedText>
      </ThemedView>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
});
