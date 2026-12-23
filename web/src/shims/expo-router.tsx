'use client';
/**
 * expo-router API on top of the Next.js App Router, so the mobile screens navigate unchanged.
 * `RouterBridge` (rendered once by the web shell) hands the Next router to the `router` singleton.
 */
import NextLink from 'next/link';
import { useParams, usePathname as useNextPathname, useRouter as useNextRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, type ReactNode } from 'react';

import { useSetScreenOptions, type ScreenOptions } from '~/shell/screen-options';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export type Href = string | { pathname: string; params?: Record<string, string | number | undefined | null> };

/** Turns an expo-router href ("/lesson/[id]" + params) into a URL. */
export function resolveHref(href: Href): string {
  if (typeof href === 'string') return href;
  const params = { ...(href.params ?? {}) };
  let path = href.pathname.replace(/\[([^\]]+)\]/g, (_, key: string) => {
    const v = params[key];
    delete params[key];
    return encodeURIComponent(String(v ?? ''));
  });
  path = path.replace(/\/\([^)]+\)/g, '') || '/';
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null) qs.set(k, String(v));
  const q = qs.toString();
  return q ? `${path}?${q}` : path;
}

type NextRouter = ReturnType<typeof useNextRouter>;
let next: NextRouter | null = null;
const queue: ((r: NextRouter) => void)[] = [];

const DEPTH_KEY = 'oris.nav.depth';
const depth = {
  get: () => (typeof sessionStorage === 'undefined' ? 0 : Number(sessionStorage.getItem(DEPTH_KEY) ?? '0')),
  set: (n: number) => typeof sessionStorage !== 'undefined' && sessionStorage.setItem(DEPTH_KEY, String(Math.max(0, n))),
};

function run(fn: (r: NextRouter) => void) {
  if (next) fn(next);
  else queue.push(fn);
}

const TAB_ROOTS = new Set(['/', '/learn', '/studio', '/profile']);

export const router = {
  push(href: Href) {
    const url = resolveHref(href);
    run((r) => {
      // Switching tabs replaces, like a tab bar; everything else stacks.
      if (TAB_ROOTS.has(url)) {
        depth.set(0);
        r.push(url);
        return;
      }
      depth.set(depth.get() + 1);
      r.push(url);
    });
  },
  navigate(href: Href) {
    router.push(href);
  },
  replace(href: Href) {
    run((r) => r.replace(resolveHref(href)));
  },
  back() {
    run((r) => {
      if (depth.get() > 0) {
        depth.set(depth.get() - 1);
        r.back();
      } else r.replace('/');
    });
  },
  canGoBack() {
    return depth.get() > 0;
  },
  dismiss() {
    router.back();
  },
  dismissAll() {
    depth.set(0);
    run((r) => r.replace('/'));
  },
  dismissTo(href: Href) {
    depth.set(0);
    run((r) => r.replace(resolveHref(href)));
  },
  setParams(params: Record<string, string>) {
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    run((r) => r.replace(url.pathname + url.search));
  },
};

export function useRouter() {
  return router;
}

/** Mount once near the root so `router` can reach the Next router. */
export function RouterBridge() {
  const r = useNextRouter();
  useEffect(() => {
    next = r;
    while (queue.length) queue.shift()!(r);
    const onPop = () => depth.set(depth.get() - 1);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [r]);
  return null;
}

export function usePathname() {
  return useNextPathname() ?? '/';
}

export function useLocalSearchParams<T extends Record<string, Any> = Record<string, string>>(): T {
  const params = useParams();
  const search = useSearchParams();
  return useMemo(() => {
    const out: Record<string, string> = {};
    search?.forEach((v, k) => (out[k] = v));
    for (const [k, v] of Object.entries(params ?? {})) out[k] = decodeURIComponent(Array.isArray(v) ? v.join('/') : String(v));
    return out as T;
  }, [params, search]);
}
export const useGlobalSearchParams = useLocalSearchParams;
export const useSegments = () => usePathname().split('/').filter(Boolean);
export const useFocusEffect = (effect: () => void | (() => void)) => {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(effect, []);
};
export const useNavigationContainerRef = () => ({ isReady: () => true });
export const useRootNavigationState = () => ({ key: 'web' });

export function Link({ href, children, asChild, ...rest }: { href: Href; children?: ReactNode; asChild?: boolean; [k: string]: Any }) {
  void asChild;
  return (
    <NextLink href={resolveHref(href)} {...rest}>
      {children}
    </NextLink>
  );
}

function ScreenOptionsSetter({ options }: { options?: ScreenOptions }) {
  const set = useSetScreenOptions();
  const path = useNextPathname();
  const title = options?.title;
  const headerShown = options?.headerShown;
  useEffect(() => {
    set({ title, headerShown, path });
  }, [set, title, headerShown, path]);
  return null;
}

function Navigator({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
function ScreenElement({ options }: { name?: string; options?: ScreenOptions | ((a: Any) => ScreenOptions) }) {
  return <ScreenOptionsSetter options={typeof options === 'function' ? undefined : options} />;
}
function Protected({ children }: { guard?: boolean; children?: ReactNode }) {
  return <>{children}</>;
}

export const Stack = Object.assign(Navigator, { Screen: ScreenElement, Protected });
export const Tabs = Object.assign(Navigator, { Screen: ScreenElement, Protected });
export const Slot = Navigator;

export const DefaultTheme = { dark: false, colors: {} as Record<string, string> };
export const DarkTheme = { dark: true, colors: {} as Record<string, string> };
export function ThemeProvider({ children }: { value?: Any; children?: ReactNode }) {
  return <>{children}</>;
}
