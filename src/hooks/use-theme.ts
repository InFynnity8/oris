/**
 * Resolves the active palette from the user's preference (System / Light /
 * Dark) and the OS color scheme. See https://docs.expo.dev/guides/color-schemes/
 */
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAppStore } from '@/state/app-store';

export function useResolvedScheme(): 'light' | 'dark' {
  const system = useColorScheme();
  const { state } = useAppStore();
  const pref = state.settings.theme;
  if (pref === 'light' || pref === 'dark') return pref;
  return system === 'dark' ? 'dark' : 'light';
}

export function useTheme() {
  return Colors[useResolvedScheme()];
}
