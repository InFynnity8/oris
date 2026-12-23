'use client';
import { createContext, use, useCallback, useState, type ReactNode } from 'react';

export type ScreenOptions = { title?: string; headerShown?: boolean; /** Route the options belong to. */ path?: string };

const Ctx = createContext<{ options: ScreenOptions; set: (o: ScreenOptions) => void }>({ options: {}, set: () => {} });

/** Lets a screen set its own header title, like `<Stack.Screen options={{ title }} />` on mobile. */
export function ScreenOptionsProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ScreenOptions>({});
  const set = useCallback((o: ScreenOptions) => setOptions((prev) => (prev.title === o.title && prev.headerShown === o.headerShown && prev.path === o.path ? prev : o)), []);
  return <Ctx value={{ options, set }}>{children}</Ctx>;
}

export const useScreenOptions = () => use(Ctx).options;
export const useSetScreenOptions = () => use(Ctx).set;
