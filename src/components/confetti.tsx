import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

const COLORS = ['#FCD45C', '#F5B820', '#E0A00B', '#FFF3D1', '#C98A04', '#3FA66B', '#3A7BD5', '#F06B5A'];

function Piece({ x, delay, color, size, drift, spin, height }: { x: number; delay: number; color: string; size: number; drift: number; spin: number; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }));
  }, [delay, t]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.85 ? 1 : (1 - t.value) / 0.15,
    transform: [{ translateX: drift * t.value }, { translateY: -40 + t.value * (height + 80) }, { rotate: `${spin * t.value}deg` }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: x, top: 0, width: size, height: size * 0.45, borderRadius: 2, backgroundColor: color }, style]} />;
}

/** Deterministic pseudo-random in [0,1) so renders stay pure. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Lightweight celebratory confetti burst (UI-thread animated). */
export function Confetti({ count = 36 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: rnd(i, 1) * width,
        delay: rnd(i, 2) * 400,
        color: COLORS[i % COLORS.length],
        size: 8 + rnd(i, 3) * 8,
        drift: (rnd(i, 4) - 0.5) * 120,
        spin: (rnd(i, 5) - 0.5) * 720,
      })),
    [count, width],
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p) => (
        <Piece key={p.id} {...p} height={height} />
      ))}
    </View>
  );
}
