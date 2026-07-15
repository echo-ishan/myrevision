/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#241A12',
    background: '#F8F5EF',
    backgroundElement: '#FFFDF8',
    backgroundSelected: '#EEE6D8',
    border: '#D8CDBB',
    danger: '#B42318',
    primary: '#3E6B55',
    primaryBorder: '#A9C8B7',
    primarySoft: '#E8F2EC',
    primaryText: '#FFFFFF',
    success: '#087443',
    textSecondary: '#6B6258',
    warning: '#B45309',
  },
  dark: {
    text: '#F7F1E8',
    background: '#0F0E0C',
    backgroundElement: '#1B1712',
    backgroundSelected: '#2A231A',
    border: '#3A3126',
    danger: '#FDA29B',
    primary: '#8BC7A7',
    primaryBorder: '#40624E',
    primarySoft: '#24382D',
    primaryText: '#102017',
    success: '#86D99E',
    textSecondary: '#B8AEA2',
    warning: '#F2B366',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
