import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { AppTextInput } from '@/components/ui/text-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { signInWithEmail, signInWithGoogle } from '@/features/auth/auth-actions';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/components/auth-layout';

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleEmailLogin() {
    setErrorMessage('');
    setIsEmailLoading(true);

    try {
      const { error } = await signInWithEmail(email, password);

      if (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } else {
        router.replace('/');
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsEmailLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setErrorMessage('');
    setIsGoogleLoading(true);

    try {
      const session = await signInWithGoogle();
      if (session) {
        router.replace('/');
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to review your cards and keep your study streak alive."
      footer={
        <ThemedText type="small" themeColor="textSecondary">
          New here?{' '}
          <Link href="/signup" asChild>
            <ThemedText type="linkPrimary">Create an account</ThemedText>
          </Link>
        </ThemedText>
      }>
      <Button variant="secondary" isLoading={isGoogleLoading} onPress={handleGoogleLogin}>
        Continue with Google
      </Button>

      <ThemedView style={styles.dividerRow}>
        <ThemedView type="border" style={styles.divider} />
        <ThemedText type="small" themeColor="textSecondary">
          or
        </ThemedText>
        <ThemedView type="border" style={styles.divider} />
      </ThemedView>

      <AppTextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />
      <AppTextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        autoCapitalize="none"
        autoComplete="password"
        secureTextEntry
        placeholder="Your password"
      />

      {errorMessage ? (
        <ThemedText type="small" themeColor="danger">
          {errorMessage}
        </ThemedText>
      ) : null}

      <Button isLoading={isEmailLoading} onPress={handleEmailLogin}>
        Sign in
      </Button>

      <Link href="/forgot-password" asChild>
        <Button variant="ghost">Forgot password?</Button>
      </Link>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  divider: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
});
