'use client';
import { forwardRef, type ReactNode } from 'react';

import { View } from './react-native';

type Point = { x: number; y: number } | [number, number];
const pt = (p: Point | undefined, d: { x: number; y: number }) => (!p ? d : Array.isArray(p) ? { x: p[0], y: p[1] } : p);

/** CSS linear-gradient with expo-linear-gradient's start/end/locations semantics. */
export function gradientCss(colors: readonly string[], start?: Point, end?: Point, locations?: readonly number[] | null) {
  const s = pt(start, { x: 0.5, y: 0 });
  const e = pt(end, { x: 0.5, y: 1 });
  // CSS angles run clockwise from "to top".
  const angle = (Math.atan2(e.x - s.x, -(e.y - s.y)) * 180) / Math.PI;
  const stops = colors.map((c, i) => (locations?.[i] !== undefined ? `${c} ${locations[i] * 100}%` : c)).join(', ');
  return `linear-gradient(${angle.toFixed(1)}deg, ${stops})`;
}

type Props = {
  colors: readonly string[];
  start?: Point;
  end?: Point;
  locations?: readonly number[] | null;
  style?: unknown;
  children?: ReactNode;
  pointerEvents?: 'none' | 'auto' | 'box-none';
};

export const LinearGradient = forwardRef<HTMLDivElement, Props>(function LinearGradient({ colors, start, end, locations, style, children, pointerEvents }, ref) {
  return (
    <View ref={ref} pointerEvents={pointerEvents} style={[style, { backgroundImage: gradientCss(colors, start, end, locations) }]}>
      {children}
    </View>
  );
});
