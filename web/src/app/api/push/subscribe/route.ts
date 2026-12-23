import { pushConfigured, removeSubscriber, saveSubscriber } from '~/server/push';

/** Saves (POST) or forgets (DELETE) a browser's reminder subscription. */
export async function POST(req: Request) {
  if (!pushConfigured()) return Response.json({ ok: false, reason: 'push-not-configured' }, { status: 503 });
  const body = (await req.json().catch(() => null)) as {
    subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    hour?: number;
    minute?: number;
    name?: string;
    timeZone?: string;
  } | null;
  const sub = body?.subscription;
  const hour = Number(body?.hour);
  const minute = Number(body?.minute);
  if (!sub?.endpoint?.startsWith('https://') || !sub.keys?.p256dh || !sub.keys?.auth || !(hour >= 0 && hour < 24) || !(minute >= 0 && minute < 60)) {
    return Response.json({ ok: false, reason: 'invalid' }, { status: 400 });
  }
  await saveSubscriber({
    subscription: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } },
    hour,
    minute,
    name: String(body?.name ?? '').slice(0, 40),
    timeZone: String(body?.timeZone ?? 'UTC').slice(0, 64),
  });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!pushConfigured()) return Response.json({ ok: false }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { endpoint?: string } | null;
  if (!body?.endpoint) return Response.json({ ok: false }, { status: 400 });
  await removeSubscriber(body.endpoint);
  return Response.json({ ok: true });
}
