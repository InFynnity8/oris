import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider, useNavigationContainerRef } from 'expo-router';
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

/** Notification taps already acted on, so a response is never replayed on a later mount. */
const handledResponses = new Set<string>();

/**
 * Opens the screen a tapped reminder points to. A tap can cold-start the app, so this
 * waits until saved state has loaded (the navigator is only rendered then) and the root
 * navigator reports ready. Navigating any earlier sends React Navigation into an update
 * loop that crashes the app the moment it opens.
 */
function useNotificationDeepLinks(enabled: boolean) {
  const navigation = useNavigationContainerRef();
  useEffect(() => {
    if (Platform.OS === 'web' || !enabled) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let sub: { remove: () => void } | undefined;

    const open = (response: Notifications.NotificationResponse) => {
      const n = response.notification;
      const id = `${n.request.identifier}:${n.date}`;
      if (handledResponses.has(id)) return;
      handledResponses.add(id);
      try {
        Notifications.clearLastNotificationResponse();
      } catch {}
      const url = n.request.content.data?.url;
      if (typeof url !== 'string' || !url.startsWith('/') || url === '/') return;
      setTimeout(() => {
        if (cancelled) return;
        try {
          router.navigate(url as never);
        } catch (e) {
          console.warn('Could not open notification link', e);
        }
      }, 250);
    };

    const start = () => {
      if (cancelled) return;
      if (!navigation.isReady()) {
        timer = setTimeout(start, 100);
        return;
      }
      const last = Notifications.getLastNotificationResponse();
      if (last) open(last);
      sub = Notifications.addNotificationResponseReceivedListener(open);
    };
    start();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      sub?.remove();
    };
  }, [enabled, navigation]);
}

function RootNavigator() {
  const { state, dispatch } = useAppStore();
  const scheme = useResolvedScheme();
  const c = Colors[scheme];
  useNotificationDeepLinks(state.hydrated && state.onboarded);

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
