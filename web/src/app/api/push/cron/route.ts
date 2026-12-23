import { pushConfigured, sendDueReminders } from '~/server/push';

/**
 * Sends the reminders that are due. Called every 15 minutes by .github/workflows/web-reminders.yml
 * (Vercel's free plan only runs its own cron jobs once a day) with `Authorization: Bearer CRON_SECRET`.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }
  if (!pushConfigured()) return Response.json({ ok: false, reason: 'push-not-configured' }, { status: 503 });
  const result = await sendDueReminders();
  return Response.json({ ok: true, ...result });
}
