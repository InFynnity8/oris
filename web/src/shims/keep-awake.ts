/** Screen Wake Lock API: keeps the screen on during warm-ups and the metronome. */
const locks = new Map<string, WakeLockSentinel>();

export async function activateKeepAwakeAsync(tag = 'default') {
  try {
    if (!('wakeLock' in navigator) || locks.has(tag)) return;
    const lock = await navigator.wakeLock.request('screen');
    locks.set(tag, lock);
    lock.addEventListener('release', () => locks.delete(tag));
  } catch {}
}

export function deactivateKeepAwake(tag = 'default') {
  const lock = locks.get(tag);
  locks.delete(tag);
  lock?.release().catch(() => {});
  return Promise.resolve();
}

export function useKeepAwake() {}
