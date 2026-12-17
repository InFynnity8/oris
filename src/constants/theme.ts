/**
 * Oris design tokens — a warm gold / amber system tuned for both schemes.
 * Light mode sits on warm ivory; dark mode on a deep "stage black" with
 * gold highlights, so the accent always reads as precious metal, not warning.
 */
import { Platform } from 'react-native';

export const Palette = {
  gold50: '#FFF9E8',
  gold100: '#FEF0C3',
  gold200: '#FDE08A',
  gold300: '#FCCB4B',
  gold400: '#F5B820',
  gold500: '#E0A00B',
  gold600: '#B97C06',
  gold700: '#935D09',
  gold800: '#784B0F',
  gold900: '#4A2E08',
  amber: '#F59E0B',
  honey: '#FFC857',
  bronze: '#A86B1F',
} as const;

export const Colors = {
  light: {
    text: '#1E1708',
    textSecondary: '#6B5F48',
    textTertiary: '#9C9077',
    background: '#FBF7EE',
    surface: '#FFFFFF',
    surfaceAlt: '#F5EEDD',
    backgroundElement: '#F3EBD8',
    backgroundSelected: '#EADFC3',
    border: '#E8DDC4',
    primary: '#C98A04',
    primaryStrong: '#A46E00',
    onPrimary: '#1E1505',
    accentSoft: '#FCEFC8',
    success: '#2F9E5B',
    danger: '#D14B3B',
    info: '#3A7BD5',
    tabBar: '#FFFDF8',
    gradient: ['#FCD45C', '#F2B01E', '#D18A00'] as const,
    heroGradient: ['#FFF3D1', '#FBE3A1'] as const,
  },
  dark: {
    text: '#F8F1E1',
    textSecondary: '#BFB197',
    textTertiary: '#857A64',
    background: '#0C0A06',
    surface: '#17140D',
    surfaceAlt: '#1F1A10',
    backgroundElement: '#211C12',
    backgroundSelected: '#2E2717',
    border: '#2E2718',
    primary: '#F7BE34',
    primaryStrong: '#FFD266',
    onPrimary: '#1E1505',
    accentSoft: '#2D2410',
    success: '#4CC27C',
    danger: '#F06B5A',
    info: '#6EA8FF',
    tabBar: '#100D08',
    gradient: ['#FFDB6E', '#F5B820', '#C98A04'] as const,
    heroGradient: ['#2A210E', '#16120A'] as const,
  },
} as const;

export type ThemeColors = (typeof Colors)['light'] | (typeof Colors)['dark'];
export type ThemeColor = {
  [K in keyof typeof Colors.light]: (typeof Colors.light)[K] extends string ? K : never;
}[keyof typeof Colors.light];

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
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

export const Radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 } as const;

export const MaxContentWidth = 720;

/** Level accents used for badges throughout the curriculum. */
export const LevelColors = {
  beginner: '#3FA66B',
  intermediate: '#3A7BD5',
  advanced: '#C98A04',
  pro: '#B5483B',
} as const;
