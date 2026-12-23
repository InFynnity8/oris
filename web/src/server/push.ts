import 'server-only';

import webpush, { type PushSubscription } from 'web-push';

/**
 * Web Push reminders. Optional: everything here is inactive until these environment variables
 * are set on Vercel (see README → "Web app"):
 *   NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT  (npx web-push generate-vapid-keys)
 *   KV_REST_API_URL + KV_REST_API_TOKEN  (Upstash Redis from the Vercel Marketplace;
 *                                         UPSTASH_REDIS_REST_URL/TOKEN also work)
 *   CRON_SECRET  (shared with the GitHub Actions schedule that calls /api/push/cron)
 */

export type Subscriber = {
  subscription: PushSubscription;
  hour: number;
  minute: number;
  name: string;
  timeZone: string;
  /** Local date (YYYY-MM-DD in the subscriber's zone) of the last reminder sent. */
  lastSent?: string;
};

const KEY = 'oris:push:subscribers';
const redisUrl = () => process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = () => process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export function pushConfigured() {
  return !!(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && redisUrl() && redisToken());
}

async function redis<T = unknown>(command: (string | number)[]): Promise<T> {
  const res = await fetch(redisUrl()!, {
    method: 'POST',
    headers: { authorization: `Bearer ${redisToken()}`, 'content-type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  const json = (await res.json()) as { result?: T; error?: string };
  if (!res.ok || json.error) throw new Error(json.error ?? `Redis error ${res.status}`);
  return json.result as T;
}

async function getSubscriber(endpoint: string): Promise<Subscriber | null> {
  const raw = await redis<string | null>(['HGET', KEY, endpoint]);
  return raw ? (JSON.parse(raw) as Subscriber) : null;
}

export async function saveSubscriber(s: Subscriber) {
  const prev = await getSubscriber(s.subscription.endpoint);
  await redis(['HSET', KEY, s.subscription.endpoint, JSON.stringify({ ...s, lastSent: prev?.lastSent })]);
}

export async function removeSubscriber(endpoint: string) {
  await redis(['HDEL', KEY, endpoint]);
}

async function allSubscribers(): Promise<Subscriber[]> {
  const flat = await redis<string[]>(['HGETALL', KEY]);
  const out: Subscriber[] = [];
  for (let i = 1; i < flat.length; i += 2) {
    try {
      out.push(JSON.parse(flat[i]) as Subscriber);
    } catch {}
  }
  return out;
}

/* Same messages as the phone app (src/lib/notifications.ts), index 0 = Sunday. */
const WEEKLY: { title: string; body: string; url: string }[] = [
  { title: 'Sunday service ready? 🙌', body: 'Do a 10-minute warm-up before you sing today. Your voice will thank you.', url: '/tools/warmups' },
  { title: 'New week, new range 🎤', body: "Lip trills and sirens — let's build that connected mix.", url: '/tools/warmups' },
  { title: 'Ear-training Tuesday 👂', body: 'Five minutes of intervals makes harmony parts easy. Can you beat your streak?', url: '/tools/ear-training' },
  { title: 'Run practice time ⚡', body: 'Slow first, fast last. Drill a pentatonic run with the metronome.', url: '/tools/riffs' },
  { title: 'Harmony check 🎶', body: 'Learn your part in the gospel 3-part stack in Harmony Lab.', url: '/tools/harmony' },
  { title: 'Rehearsal tonight? 🔥', body: 'Warm up, hydrate, and mark lightly during run-throughs.', url: '/tools/warmups' },
  { title: 'Keep the streak alive ✨', body: 'A short session counts. Open Oris and sing for 5 minutes.', url: '/' },
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function localNow(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
    weekday: DAYS.indexOf(get('weekday')),
  };
}

/**
 * Sends each subscriber's reminder once a day, on the first run at or after their chosen
 * time (within two hours, so a delayed schedule still delivers but never in the night).
 */
export async function sendDueReminders(now = new Date()) {
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT ?? 'https://github.com/InFynnity8/oris',
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  const subs = await allSubscribers();
  let sent = 0;
  let removed = 0;
  for (const s of subs) {
    let local;
    try {
      local = localNow(s.timeZone || 'UTC', now);
    } catch {
      local = localNow('UTC', now);
    }
    const late = local.minutes - (s.hour * 60 + s.minute);
    if (late < 0 || late > 120 || s.lastSent === local.date) continue;
    const msg = WEEKLY[local.weekday] ?? WEEKLY[6];
    const body = s.name ? `${s.name}, ${msg.body.charAt(0).toLowerCase()}${msg.body.slice(1)}` : msg.body;
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify({ title: msg.title, body, url: msg.url }), { TTL: 60 * 60 * 2, urgency: 'normal' });
      sent++;
      await redis(['HSET', KEY, s.subscription.endpoint, JSON.stringify({ ...s, lastSent: local.date })]);
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      // The browser unsubscribed or the app was removed: forget this subscription.
      if (status === 404 || status === 410) {
        await removeSubscriber(s.subscription.endpoint);
        removed++;
      }
    }
  }
  return { subscribers: subs.length, sent, removed };
}
