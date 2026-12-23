import type { NextConfig } from 'next';

/**
 * The web app runs the mobile app's own screens (copied to src/mobile by
 * scripts/sync-mobile.mjs). Native modules they import resolve to browser
 * stand-ins in src/shims. Keep this list in step with tsconfig.json "paths".
 */
export const SHIMS: Record<string, string> = {
  'react-native': './src/shims/react-native.tsx',
  'expo-router': './src/shims/expo-router.tsx',
  'expo-linear-gradient': './src/shims/expo-linear-gradient.tsx',
  'react-native-safe-area-context': './src/shims/safe-area.tsx',
  'expo-blur': './src/shims/expo-blur.tsx',
  'react-native-svg': './src/shims/svg.tsx',
  'react-native-reanimated': './src/shims/reanimated.tsx',
  'expo-keep-awake': './src/shims/keep-awake.ts',
  'expo-web-browser': './src/shims/web-browser.ts',
  'expo-constants': './src/shims/constants.ts',
  'expo-haptics': './src/shims/haptics.ts',
  'expo-status-bar': './src/shims/status-bar.tsx',
  'expo-splash-screen': './src/shims/splash-screen.ts',
  'react-native-gesture-handler': './src/shims/gesture-handler.tsx',
  'expo-device': './src/shims/device.ts',
  '@expo/vector-icons/Ionicons': './src/shims/ionicons.tsx',
  '@react-native-async-storage/async-storage': './src/shims/async-storage.ts',
  'expo-audio': './src/shims/expo-audio.ts',
  'expo-file-system': './src/shims/file-system.ts',
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The web app is self-contained (the mobile source is copied into src/mobile).
  turbopack: { root: __dirname, resolveAlias: SHIMS },
};

export default nextConfig;
