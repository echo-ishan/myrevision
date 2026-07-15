import { Link } from 'expo-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AppTextInput } from '@/components/ui/text-input';
import { ThemedText } from '@/components/themed-text';
import { sendPasswordReset } from '@/features/auth/auth-actions';
import { getAuthErrorMessage } from '@/features/auth/auth-errors';
import { AuthLayout } from '@/features/auth/components/auth-layout';

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handlePasswordReset() {
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const { error } = await sendPasswordReset(email);

      if (error) {
        setErrorMessage(getAuthErrorMessage(error));
      } else {
        setSuccessMessage('If an account exists for that email, a reset link is on its way.');
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your email and Supabase will send a password reset link."
      footer={
        <Link href="/login" asChild>
          <ThemedText type="linkPrimary">Back to sign in</ThemedText>
        </Link>
      }>
      <AppTextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="you@example.com"
      />

      {errorMessage ? (
        <ThemedText type="small" themeColor="danger">
          {errorMessage}
        </ThemedText>
      ) : null}
      {successMessage ? (
        <ThemedText type="small" themeColor="success">
          {successMessage}
        </ThemedText>
      ) : null}

      <Button isLoading={isLoading} onPress={handlePasswordReset}>
        Send reset link
      </Button>
    </AuthLayout>
  );
}
