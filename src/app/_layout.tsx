import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AchievementWatcher } from '@/components/achievement-watcher';
import { Colors } from '@/constants/theme';
import { useResolvedScheme } from '@/hooks/use-theme';
import { configureAudio } from '@/lib/audio-engine';
import { registerForPushNotifications, scheduleReminders } from '@/lib/notifications';
import { AppStoreProvider, useAppStore } from '@/state/app-store';

SplashScreen.preventAutoHideAsync().catch(() => {});

function useNotificationDeepLinks() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const open = (n: Notifications.Notification) => {
      const url = n.request.content.data?.url;
      if (typeof url === 'string') router.push(url as never);
    };
    const last = Notifications.getLastNotificationResponse();
    if (last) open(last.notification);
    const sub = Notifications.addNotificationResponseReceivedListener((r) => open(r.notification));
    return () => sub.remove();
  }, []);
}

function RootNavigator() {
  const { state, dispatch } = useAppStore();
  const scheme = useResolvedScheme();
  const c = Colors[scheme];
  useNotificationDeepLinks();

  useEffect(() => {
    if (!state.hydrated) return;
    SplashScreen.hideAsync().catch(() => {});
    configureAudio();
    if (state.onboarded && state.settings.reminders) {
      scheduleReminders(state.settings.reminderHour, state.settings.reminderMinute, state.name).catch(() => {});
    }
    if (state.onboarded) {
      registerForPushNotifications().then((token) => {
        if (token && token !== state.pushToken) dispatch({ type: 'patch', patch: { pushToken: token } });
      });
    }
    // Run once after hydration / onboarding — not on every state change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hydrated, state.onboarded]);

  const navTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...navTheme,
    colors: { ...navTheme.colors, primary: c.primary, background: c.background, card: c.surface, text: c.text, border: c.border },
  };

  if (!state.hydrated) return null;

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerTintColor: c.primary,
          headerTitleStyle: { color: c.text, fontWeight: '700' },
          headerStyle: { backgroundColor: c.background },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.background },
        }}>
        <Stack.Protected guard={state.onboarded}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="module/[id]" options={{ title: '' }} />
          <Stack.Screen name="lesson/[id]" options={{ title: '' }} />
          <Stack.Screen name="quiz/[id]" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="tools/tuner" options={{ title: 'Tuner' }} />
          <Stack.Screen name="tools/metronome" options={{ title: 'Metronome' }} />
          <Stack.Screen name="tools/range-test" options={{ title: 'Range Test' }} />
          <Stack.Screen name="tools/warmups" options={{ title: 'Warm-ups' }} />
          <Stack.Screen name="tools/ear-training" options={{ title: 'Ear Training' }} />
          <Stack.Screen name="tools/piano" options={{ title: 'Piano' }} />
          <Stack.Screen name="tools/harmony" options={{ title: 'Harmony Lab' }} />
          <Stack.Screen name="tools/riffs" options={{ title: 'Riff Builder' }} />
          <Stack.Screen name="library" options={{ title: 'Library' }} />
          <Stack.Screen name="tour" options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade_from_bottom' }} />
        </Stack.Protected>
        <Stack.Protected guard={!state.onboarded}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      <AchievementWatcher />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppStoreProvider>
          <RootNavigator />
        </AppStoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
