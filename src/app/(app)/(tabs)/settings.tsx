import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Header } from '@/components/ui/header';
import { Screen } from '@/components/ui/screen';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-context';
import { SpeechVoiceControl } from '@/features/speech/speech-voice-control';
import { ThemeModeControl } from '@/features/theme/theme-mode-control';

export default function SettingsScreen() {
  const { signOut, user } = useAuth();

  return (
    <Screen>
      <Header
        eyebrow="Account"
        title="Settings"
        subtitle="Keep account controls simple while the app shell comes together."
      />

      <Card>
        <ThemedText type="smallBold">Signed in as</ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.email}>
          {user?.email}
        </ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold">Appearance</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Follow the device setting or choose a theme for this app.
        </ThemedText>
        <ThemeModeControl />
      </Card>

      <Card>
        <ThemedText type="smallBold">Speech voice</ThemedText>
        <SpeechVoiceControl />
      </Card>

      <Button variant="secondary" onPress={signOut}>
        Sign out
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  email: {
    marginTop: -Spacing.one,
  },
});
