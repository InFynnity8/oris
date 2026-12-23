'use client';
import { useEffect } from 'react';

import { messageFor, readReminder, showLocalNotification, writeReminder } from '@/lib/notifications';
import { useAppStore } from '@/state/app-store';

const today = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/**
 * Shows the daily practice reminder while Oris is open or in a background tab. With Web Push
 * configured the server sends it when Oris is closed; the shared tag stops it appearing twice.
 */
export function useLocalReminders() {
  const { state } = useAppStore();
  const on = state.hydrated && state.onboarded && state.settings.reminders;
  useEffect(() => {
    if (!on) return;
    const check = () => {
      const r = readReminder();
      if (!r) return;
      const now = new Date();
      const due = now.getHours() * 60 + now.getMinutes() >= r.hour * 60 + r.minute;
      // Only fire within an hour of the chosen time, so opening Oris late at night doesn't nag.
      const fresh = now.getHours() * 60 + now.getMinutes() - (r.hour * 60 + r.minute) < 60;
      if (!due || !fresh || r.lastShown === today(now)) return;
      writeReminder({ ...r, lastShown: today(now) });
      const msg = messageFor(now.getDay(), r.name);
      void showLocalNotification(msg.title, msg.body, msg.url);
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [on]);
}
