/**
 * Web version of practice reminders (replaces src/lib/notifications.ts in the web build).
 *
 * - With Web Push configured (NEXT_PUBLIC_VAPID_PUBLIC_KEY + the /api/push routes), the
 *   browser subscribes and the server sends the daily reminder even when Oris is closed.
 *   On iPhone this works once Oris is added to the Home Screen (iOS 16.4+).
 * - Without it, reminders still show while Oris is open or in a background tab.
 */
export const REMINDER_CHANNEL = 'practice-reminders';

/** One message per weekday (index 0 = Sunday), each deep-linking to a relevant screen. */
export const WEEKLY_MESSAGES: { title: string; body: string; url: string }[] = [
  { title: 'Sunday service ready? 🙌', body: 'Do a 10-minute warm-up before you sing today. Your voice will thank you.', url: '/tools/warmups' },
  { title: 'New week, new range 🎤', body: 'Lip trills and sirens — let\'s build that connected mix.', url: '/tools/warmups' },
  { title: 'Ear-training Tuesday 👂', body: 'Five minutes of intervals makes harmony parts easy. Can you beat your streak?', url: '/tools/ear-training' },
  { title: 'Run practice time ⚡', body: 'Slow first, fast last. Drill a pentatonic run with the metronome.', url: '/tools/riffs' },
  { title: 'Harmony check 🎶', body: 'Learn your part in the gospel 3-part stack in Harmony Lab.', url: '/tools/harmony' },
  { title: 'Rehearsal tonight? 🔥', body: 'Warm up, hydrate, and mark lightly during run-throughs.', url: '/tools/warmups' },
  { title: 'Keep the streak alive ✨', body: 'A short session counts. Open Oris and sing for 5 minutes.', url: '/' },
];

const SCHEDULE_KEY = 'oris.web.reminder';
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? '';

export type WebReminder = { hour: number; minute: number; name?: string; lastShown?: string };

export function readReminder(): WebReminder | null {
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    return raw ? (JSON.parse(raw) as WebReminder) : null;
  } catch {
    return null;
  }
}
export function writeReminder(r: WebReminder | null) {
  try {
    if (r) localStorage.setItem(SCHEDULE_KEY, JSON.stringify(r));
    else localStorage.removeItem(SCHEDULE_KEY);
  } catch {}
}

export function messageFor(day: number, name?: string) {
  const msg = WEEKLY_MESSAGES[day % 7];
  const body = name ? `${name}, ${msg.body.charAt(0).toLowerCase()}${msg.body.slice(1)}` : msg.body;
  return { title: msg.title, body, url: msg.url };
}

const supported = () => typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!supported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    return (await Notification.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

async function registration() {
  return (await navigator.serviceWorker.getRegistration()) ?? navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
}

function urlBase64ToUint8Array(base64: string) {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(padded);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function syncPush(r: WebReminder | null) {
  if (!VAPID || !('PushManager' in window)) return;
  try {
    const reg = await registration();
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!r) {
      if (sub) {
        await fetch('/api/push/subscribe', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
        await sub.unsubscribe().catch(() => {});
      }
      return;
    }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID) });
    await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        subscription: sub.toJSON(),
        hour: r.hour,
        minute: r.minute,
        name: r.name ?? '',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    });
  } catch (e) {
    console.warn('[oris] push subscription failed', e);
  }
}

/** Saves the daily reminder time and (when available) registers for Web Push. */
export async function scheduleReminders(hour: number, minute: number, name?: string): Promise<boolean> {
  const ok = await ensureNotificationPermission();
  if (!ok) {
    writeReminder(null);
    return false;
  }
  const prev = readReminder();
  writeReminder({ hour, minute, name, lastShown: prev?.lastShown });
  await syncPush({ hour, minute, name });
  return true;
}

export async function cancelReminders() {
  writeReminder(null);
  if (supported()) await syncPush(null);
}

/** Shows a notification through the service worker, so tapping it opens Oris at `url`. */
export async function showLocalNotification(title: string, body: string, url: string) {
  if (!supported() || Notification.permission !== 'granted') return false;
  const reg = await registration();
  await navigator.serviceWorker.ready;
  await reg.showNotification(title, { body, icon: '/icons/icon-192.png', badge: '/icons/badge-96.png', data: { url }, tag: 'oris-reminder' });
  return true;
}

/** "Send test notification" in Settings. */
export async function sendTestNotification() {
  if (!(await ensureNotificationPermission())) return false;
  setTimeout(() => {
    void showLocalNotification('Oris is ready 🎤', 'Notifications are working. Time to warm up!', '/tools/warmups');
  }, 2000);
  return true;
}

/** Native push tokens don't exist on the web; Web Push is handled in scheduleReminders. */
export async function registerForPushNotifications(): Promise<string | null> {
  return null;
}
