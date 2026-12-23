'use client';
/**
 * The web counterpart of the mobile root layout: state, theme, the onboarding gate,
 * the stack header with its back button, the bottom tab bar, reminders and install prompt.
 */
import { usePathname } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { InsetsCovered } from '~/shims/safe-area';
import { router, RouterBridge } from '~/shims/expo-router';
import { Ionicons } from '~/shims/ionicons';
import { InstallPrompt } from '~/shell/install-prompt';
import { useLocalReminders } from '~/shell/reminders';
import { ScreenOptionsProvider, useScreenOptions } from '~/shell/screen-options';
import { AchievementWatcher } from '@/components/achievement-watcher';
import { Colors } from '@/constants/theme';
import { useResolvedScheme } from '@/hooks/use-theme';
import { configureAudio } from '@/lib/audio-engine';
import { scheduleReminders } from '@/lib/notifications';
import { AppStoreProvider, useAppStore } from '@/state/app-store';

const TABS = [
  { href: '/', title: 'Home', icon: 'home-outline', active: 'home' },
  { href: '/learn', title: 'Learn', icon: 'book-outline', active: 'book' },
  { href: '/studio', title: 'Studio', icon: 'mic-outline', active: 'mic' },
  { href: '/profile', title: 'Profile', icon: 'person-circle-outline', active: 'person-circle' },
] as const;

/** Header titles, as set on the mobile Stack. Module and lesson screens set their own. */
const TITLES: Record<string, string> = {
  '/tools/tuner': 'Tuner',
  '/tools/metronome': 'Metronome',
  '/tools/range-test': 'Range Test',
  '/tools/warmups': 'Warm-ups',
  '/tools/ear-training': 'Ear Training',
  '/tools/piano': 'Piano',
  '/tools/harmony': 'Harmony Lab',
  '/tools/riffs': 'Riff Builder',
  '/library': 'Library',
};

const isTab = (p: string) => TABS.some((t) => t.href === p);
const noHeader = (p: string) => isTab(p) || p.startsWith('/quiz') || p.startsWith('/tour') || p.startsWith('/onboarding');

function Header({ path }: { path: string }) {
  const scheme = useResolvedScheme();
  const c = Colors[scheme];
  const opts = useScreenOptions();
  const own = opts.path === path ? opts : {};
  const title = own.title ?? TITLES[path] ?? '';
  return (
    <header className="shell-header" style={{ background: c.background, color: c.text }}>
      <button type="button" className="shell-back" aria-label="Back" onClick={() => router.back()} style={{ color: c.primary }}>
        <Ionicons name="chevron-back" size={26} color={c.primary} />
      </button>
      <h1 className="shell-title">{title}</h1>
      <span className="shell-back" aria-hidden />
    </header>
  );
}

function TabBar({ path }: { path: string }) {
  const c = Colors[useResolvedScheme()];
  return (
    <nav className="shell-tabs" style={{ background: c.tabBar, borderTopColor: c.border }} aria-label="Main">
      {TABS.map((t) => {
        const on = t.href === path;
        const color = on ? c.primary : c.textTertiary;
        return (
          <button key={t.href} type="button" className="shell-tab" aria-current={on ? 'page' : undefined} onClick={() => !on && router.push(t.href)} style={{ color }}>
            <Ionicons name={on ? t.active : t.icon} size={23} color={color} />
            <span>{t.title}</span>
          </button>
        );
      })}
    </nav>
  );
}

function Chrome({ children }: { children: ReactNode }) {
  const { state } = useAppStore();
  const path = usePathname() ?? '/';
  const scheme = useResolvedScheme();
  const c = Colors[scheme];
  useLocalReminders();

  // Same gate as the phone app: first run goes through onboarding, nothing else until then.
  const onOnboarding = path.startsWith('/onboarding');
  const redirect = state.hydrated ? (!state.onboarded && !onOnboarding ? '/onboarding' : state.onboarded && onOnboarding ? '/' : null) : null;
  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect]);

  useEffect(() => {
    if (!state.hydrated) return;
    configureAudio();
    if (state.onboarded && state.settings.reminders) {
      scheduleReminders(state.settings.reminderHour, state.settings.reminderMinute, state.name).catch(() => {});
    }
    // Once after loading, as on the phone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.hydrated, state.onboarded]);

  useEffect(() => {
    document.documentElement.dataset.theme = scheme;
    document.documentElement.style.colorScheme = scheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.background);
  }, [scheme, c.background]);

  if (!state.hydrated || redirect) return <div className="shell" style={{ background: c.background }} />;

  const tab = isTab(path);
  const header = !noHeader(path);
  return (
    <div className="shell" style={{ background: c.background, color: c.text }}>
      {header ? <Header path={path} /> : null}
      <main className="shell-screen">
        <InsetsCovered top={header} bottom={tab}>
          {children}
        </InsetsCovered>
      </main>
      {tab ? <TabBar path={path} /> : null}
      <AchievementWatcher />
      <InstallPrompt show={tab} />
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppStoreProvider>
      <ScreenOptionsProvider>
        <RouterBridge />
        <Chrome>{children}</Chrome>
      </ScreenOptionsProvider>
    </AppStoreProvider>
  );
}
