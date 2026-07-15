import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/features/theme/theme-context';

export function useTheme() {
  const { resolvedTheme } = useThemePreference();

  return Colors[resolvedTheme];
}
