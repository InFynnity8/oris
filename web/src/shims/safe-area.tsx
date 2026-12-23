'use client';
import { createContext, use, useSyncExternalStore, type ReactNode } from 'react';

import { View } from './react-native';

type Insets = { top: number; bottom: number; left: number; right: number };
const ZERO: Insets = { top: 0, bottom: 0, left: 0, right: 0 };
let snapshot: Insets = ZERO;
let probe: HTMLDivElement | null = null;

/** Reads env(safe-area-inset-*) (notch, home indicator) from a hidden probe element. */
function read(): Insets {
  if (typeof document === 'undefined') return ZERO;
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  const next = {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0,
  };
  if (next.top !== snapshot.top || next.bottom !== snapshot.bottom || next.left !== snapshot.left || next.right !== snapshot.right) snapshot = next;
  return snapshot;
}

function subscribe(cb: () => void) {
  window.addEventListener('resize', cb);
  window.addEventListener('orientationchange', cb);
  return () => {
    window.removeEventListener('resize', cb);
    window.removeEventListener('orientationchange', cb);
  };
}

/** Edges the web shell already covers (its header covers the top, its tab bar the bottom). */
const Covered = createContext<{ top?: boolean; bottom?: boolean }>({});

export function InsetsCovered({ top, bottom, children }: { top?: boolean; bottom?: boolean; children?: ReactNode }) {
  return <Covered value={{ top, bottom }}>{children}</Covered>;
}

export function useSafeAreaInsets(): Insets {
  const raw = useSyncExternalStore(subscribe, read, () => ZERO);
  const covered = use(Covered);
  if (!covered.top && !covered.bottom) return raw;
  return { ...raw, top: covered.top ? 0 : raw.top, bottom: covered.bottom ? 0 : raw.bottom };
}

export function SafeAreaProvider({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function SafeAreaView({ children, style }: { children?: ReactNode; style?: unknown; edges?: string[] }) {
  return <View style={[{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }, style]}>{children}</View>;
}

export const initialWindowMetrics = { insets: ZERO, frame: { x: 0, y: 0, width: 0, height: 0 } };
