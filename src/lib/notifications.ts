/**
 * Practice reminders (local, scheduled) + Expo push registration (remote).
 * Docs: https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
 */
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const REMINDER_CHANNEL = 'practice-reminders';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** One message per weekday (1 = Sunday), each deep-linking to a relevant screen. */
export const WEEKLY_MESSAGES: { title: string; body: string; url: string }[] = [
  { title: 'Sunday service ready? 🙌', body: 'Do a 10-minute warm-up before you sing today. Your voice will thank you.', url: '/tools/warmups' },
  { title: 'New week, new range 🎤', body: 'Lip trills and sirens — let\'s build that connected mix.', url: '/tools/warmups' },
  { title: 'Ear-training Tuesday 👂', body: 'Five minutes of intervals makes harmony parts easy. Can you beat your streak?', url: '/tools/ear-training' },
  { title: 'Run practice time ⚡', body: 'Slow first, fast last. Drill a pentatonic run with the metronome.', url: '/tools/riffs' },
  { title: 'Harmony check 🎶', body: 'Learn your part in the gospel 3-part stack in Harmony Lab.', url: '/tools/harmony' },
  { title: 'Rehearsal tonight? 🔥', body: 'Warm up, hydrate, and mark lightly during run-throughs.', url: '/tools/warmups' },
  { title: 'Keep the streak alive ✨', body: 'A short session counts. Open Oris and sing for 5 minutes.', url: '/' },
];

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    // A channel failure (e.g. inside Expo Go) must not block permission or scheduling:
    // Android falls back to the default channel.
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, {
      name: 'Practice reminders',
      // eslint-disable-next-line import/namespace -- re-exported enum the resolver can't follow
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#F5B820',
      vibrationPattern: [0, 200, 120, 200],
    }).catch(() => null);
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Replaces all practice reminders with one per weekday at the chosen time. */
export async function scheduleReminders(hour: number, minute: number, name?: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const ok = await ensureNotificationPermission();
  if (!ok) return false;
  for (let i = 0; i < 7; i++) {
    const msg = WEEKLY_MESSAGES[i];
    await Notifications.scheduleNotificationAsync({
      content: {
        title: msg.title,
        body: name ? `${name}, ${msg.body.charAt(0).toLowerCase()}${msg.body.slice(1)}` : msg.body,
        data: { url: msg.url },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: i + 1,
        hour,
        minute,
        channelId: REMINDER_CHANNEL,
      },
    });
  }
  return true;
}

export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Sends an immediate local notification — used by "Send test notification" in Settings. */
export async function sendTestNotification() {
  if (!(await ensureNotificationPermission())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Oris is ready 🎤', body: 'Notifications are working. Time to warm up!', data: { url: '/tools/warmups' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 2, channelId: REMINDER_CHANNEL },
  });
  return true;
}

/**
 * Registers this device with the Expo Push Service and returns its token.
 * Requires a physical device and (on Android) FCM credentials on the EAS project.
 */
export async function registerForPushNotifications(): Promise<string | null> {
  if (Platform.OS === 'web' || !Device.isDevice) return null;
  if (!(await ensureNotificationPermission())) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return null;
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch {
    return null;
  }
}
