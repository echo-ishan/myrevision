import type { ReactNode } from 'react';
import { Image } from 'expo-image';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ThemeModeControl } from '@/features/theme/theme-mode-control';
import { useTheme } from '@/hooks/use-theme';

type AuthLayoutProps = {
  children: ReactNode;
  footer?: ReactNode;
  subtitle: string;
  title: string;
};

export function AuthLayout({ children, footer, subtitle, title }: AuthLayoutProps) {
  const theme = useTheme();

  return (
    <ThemedView style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}>
          <ScrollView
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
            style={styles.scrollView}>
            <ThemedView style={styles.topBar}>
              <ThemedView style={styles.brandRow}>
                <Image
                  source={require('@/assets/images/demo-splash-logo.png')}
                  style={styles.brandMark}
                />
                <ThemedText type="smallBold" themeColor="primary" style={styles.brand}>
                  Demo Revise
                </ThemedText>
              </ThemedView>
              <ThemeModeControl compact fullWidth />
            </ThemedView>

            <ThemedView
              type="backgroundElement"
              style={[styles.panel, { borderColor: theme.border }]}>
              <ThemedView type="backgroundElement" style={styles.header}>
                <ThemedText type="subtitle" style={styles.title}>
                  {title}
                </ThemedText>
                <ThemedText themeColor="textSecondary" style={styles.subtitle}>
                  {subtitle}
                </ThemedText>
              </ThemedView>
              {children}
            </ThemedView>

            {footer ? <ThemedView style={styles.footer}>{footer}</ThemedView> : null}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    gap: Spacing.four,
    alignSelf: 'center',
    width: '100%',
    maxWidth: Math.min(MaxContentWidth, 520),
  },
  topBar: {
    alignItems: 'stretch',
    gap: Spacing.two,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: Spacing.two,
  },
  brandMark: {
    height: 34,
    width: 34,
  },
  header: {
    gap: Spacing.two,
  },
  brand: {
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  panel: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
    gap: Spacing.four,
    padding: Spacing.four,
  },
  footer: {
    alignItems: 'center',
  },
});
