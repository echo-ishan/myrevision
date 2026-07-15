import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import {
  SpeechVoicePreference,
  useSpeechPreference,
} from '@/features/speech/speech-preference-context';
import { useTheme } from '@/hooks/use-theme';
import { triggerHaptic } from '@/lib/haptics';

const OPTIONS: { label: string; value: SpeechVoicePreference }[] = [
  { label: 'Default', value: 'default' },
  { label: 'Female', value: 'female' },
  { label: 'Male', value: 'male' },
];

export function SpeechVoiceControl() {
  const theme = useTheme();
  const { preference, selectedVoiceName, setPreference } = useSpeechPreference();

  return (
    <View style={styles.container}>
      <View
        accessibilityLabel="Speech voice"
        style={[
          styles.segmentedControl,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        ]}>
        {OPTIONS.map((option) => {
          const isSelected = preference === option.value;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              key={option.value}
              onPress={() => {
                if (!isSelected) {
                  triggerHaptic('selection');
                }

                setPreference(option.value);
              }}
              style={({ pressed }) => [
                styles.option,
                isSelected && { backgroundColor: theme.backgroundSelected },
                pressed && styles.pressed,
              ]}>
              <ThemedText
                type="smallBold"
                themeColor={isSelected ? 'text' : 'textSecondary'}
                style={styles.label}>
                {option.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {selectedVoiceName ? (
        <ThemedText type="small" themeColor="textSecondary">
          {selectedVoiceName}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.one,
  },
  segmentedControl: {
    alignSelf: 'stretch',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    maxWidth: '100%',
    padding: Spacing.half,
  },
  option: {
    alignItems: 'center',
    borderRadius: 7,
    flex: 1,
    justifyContent: 'center',
    minHeight: 34,
    minWidth: 0,
    paddingHorizontal: Spacing.one,
  },
  pressed: {
    opacity: 0.72,
  },
  label: {
    textAlign: 'center',
  },
});
