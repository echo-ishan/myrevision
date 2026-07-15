import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { AppTextInput } from '@/components/ui/text-input';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { signInWithGoogle, signUpWithEmail } from '@/features/auth/auth-actions';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/components/auth-layout';

export function SignupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  async function handleSignup() {
    setErrorMessage('');
    setSuccessMessage('');
    setIsEmailLoading(true);

    try {
      const { data, error } = await signUpWithEmail(email, password, fullName);

      if (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } else if (data.session) {
        router.replace('/');
      } else {
        setSuccessMessage('Check your email to confirm your account, then sign in.');
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsEmailLoading(false);
    }
  }

  async function handleGoogleSignup() {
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
      title="Create account"
      subtitle="Start saving decks, cards, and review progress under your own profile."
      footer={
        <ThemedText type="small" themeColor="textSecondary">
          Already have an account?{' '}
          <Link href="/login" asChild>
            <ThemedText type="linkPrimary">Sign in</ThemedText>
          </Link>
        </ThemedText>
      }>
      <Button variant="secondary" isLoading={isGoogleLoading} onPress={handleGoogleSignup}>
        Continue with Google
      </Button>

      <AppTextInput
        label="Name"
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
        autoComplete="name"
        placeholder="Ishan"
      />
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
        autoComplete="new-password"
        secureTextEntry
        placeholder="At least 6 characters"
      />

      {errorMessage ? (
        <ThemedText type="small" themeColor="danger">
          {errorMessage}
        </ThemedText>
      ) : null}
      {successMessage ? (
        <ThemedText type="small" themeColor="success" style={styles.success}>
          {successMessage}
        </ThemedText>
      ) : null}

      <Button isLoading={isEmailLoading} onPress={handleSignup}>
        Create account
      </Button>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  success: {
    marginTop: -Spacing.one,
  },
});
