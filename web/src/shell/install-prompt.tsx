'use client';
/**
 * Registers the service worker (offline + reminders) and offers to install Oris:
 * the native install prompt on Android/desktop Chrome, and Add to Home Screen steps on iPhone.
 */
import { useEffect, useState } from 'react';

import { Ionicons } from '~/shims/ionicons';
import { Colors } from '@/constants/theme';
import { useResolvedScheme } from '@/hooks/use-theme';
import { useAppStore } from '@/state/app-store';

type BeforeInstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const DISMISS_KEY = 'oris.install.dismissed';
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
// Ask again a week after a "Not now".
const recentlyDismissed = () => Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < 7 * 864e5;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** `show` is false outside the main tabs, so it never covers a lesson, quiz or the tour. */
export function InstallPrompt({ show }: { show: boolean }) {
  const c = Colors[useResolvedScheme()];
  const { state } = useAppStore();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  // Only mounted in the browser (the shell renders after saved state loads), so reading
  // window here is safe. iPhone has no install event: show the Add to Home Screen steps.
  const [ios] = useState(() => isIOS() && !isStandalone() && !recentlyDismissed());
  const [hidden, setHidden] = useState(() => !ios);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
    }
    if (isStandalone() || recentlyDismissed()) return;
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setHidden(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  // Don't interrupt first-run onboarding.
  if (!show || hidden || !state.onboarded || (!deferred && !ios)) return null;

  const close = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setHidden(true);
  };
  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice.catch(() => null);
    setDeferred(null);
    setHidden(true);
  };

  return (
    <div className="install" role="dialog" aria-label="Install Oris" style={{ background: c.surface, color: c.text, borderColor: c.border }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- a tiny static icon; next/image adds nothing */}
      <img src="/icons/icon-192.png" alt="" width={44} height={44} className="install-icon" />
      <div className="install-text">
        <strong>Install Oris</strong>
        {ios ? (
          <span style={{ color: c.textSecondary }}>
            Tap <Ionicons name="share-outline" size={15} color={c.primary} /> Share, then <b>Add to Home Screen</b>. You&apos;ll get reminders and full-screen practice.
          </span>
        ) : (
          <span style={{ color: c.textSecondary }}>Add it to your home screen. It works offline, like an app.</span>
        )}
      </div>
      <div className="install-actions">
        {!ios ? (
          <button type="button" className="install-go" onClick={install} style={{ background: c.primary, color: c.onPrimary }}>
            Install
          </button>
        ) : null}
        <button type="button" className="install-close" aria-label="Not now" onClick={close} style={{ color: c.textTertiary }}>
          <Ionicons name="close" size={20} color={c.textTertiary} />
        </button>
      </div>
    </div>
  );
}
