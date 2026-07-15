import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ThemePreference, useThemePreference } from '@/features/theme/theme-context';
import { triggerHaptic } from '@/lib/haptics';

const OPTIONS: { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

type ThemeModeControlProps = {
  compact?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ThemeModeControl({
  compact = false,
  fullWidth = false,
  style,
}: ThemeModeControlProps) {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();

  return (
    <View
      accessibilityLabel="Color theme"
      style={[
        styles.container,
        fullWidth && styles.fullWidth,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        style,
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
              fullWidth && styles.optionFluid,
              compact && styles.compactOption,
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
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    maxWidth: '100%',
    padding: Spacing.half,
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
  option: {
    borderRadius: 7,
    minHeight: 34,
    minWidth: 64,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
  optionFluid: {
    flex: 1,
    minWidth: 0,
  },
  compactOption: {
    paddingHorizontal: Spacing.one,
  },
  pressed: {
    opacity: 0.72,
  },
  label: {
    textAlign: 'center',
  },
});
