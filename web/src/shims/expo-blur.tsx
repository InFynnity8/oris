'use client';
import { forwardRef, type ReactNode } from 'react';

import { View } from './react-native';

/** The page itself is the blur target on the web, so this is a plain container. */
export const BlurTargetView = forwardRef<HTMLDivElement, { style?: unknown; children?: ReactNode }>(function BlurTargetView({ style, children }, ref) {
  return (
    <View ref={ref} style={style}>
      {children}
    </View>
  );
});

type BlurProps = {
  intensity?: number;
  tint?: string;
  style?: unknown;
  children?: ReactNode;
  blurTarget?: unknown;
  blurMethod?: string;
  blurReductionFactor?: number;
};

/** Frosted glass via CSS backdrop-filter. */
export function BlurView({ intensity = 50, style, children }: BlurProps) {
  const r = Math.round(Math.min(100, intensity) / 4);
  return <View style={[style, { backdropFilter: `blur(${r}px) saturate(1.6)`, WebkitBackdropFilter: `blur(${r}px) saturate(1.6)` }]}>{children}</View>;
}
