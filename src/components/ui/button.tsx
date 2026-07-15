import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type GestureResponderEvent,
  type PressableProps,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { triggerHaptic, type HapticFeedback } from '@/lib/haptics';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = PressableProps & {
  children: ReactNode;
  haptic?: HapticFeedback | false;
  isLoading?: boolean;
  variant?: ButtonVariant;
};

export function Button({
  children,
  disabled,
  haptic = 'tap',
  isLoading = false,
  onPress,
  variant = 'primary',
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || isLoading;
  const theme = useTheme();

  function handlePress(event: GestureResponderEvent) {
    if (haptic) {
      triggerHaptic(haptic);
    }

    onPress?.(event);
  }

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={handlePress}
      style={(state) => [
        styles.base,
        variant === 'primary' && { backgroundColor: theme.primary },
        variant === 'secondary' && styles.secondary,
        variant === 'secondary' && {
          backgroundColor: theme.primarySoft,
          borderColor: theme.primaryBorder,
        },
        variant === 'ghost' && styles.ghost,
        state.pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'primary' ? theme.primaryText : theme.primary} />
      ) : (
        <ThemedText
          type="smallBold"
          style={[
            styles.label,
            { color: variant === 'primary' ? theme.primaryText : theme.primary },
          ]}>
          {children}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  secondary: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.75,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    textAlign: 'center',
  },
});
