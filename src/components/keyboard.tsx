import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { isBlackKey, midiToLabel } from '@/lib/music';

type Props = {
  from: number;
  to: number;
  onPress?: (midi: number) => void;
  /** Keys to mark (e.g. scale tones) with an optional small label. */
  marks?: Map<number, string>;
  active?: Set<number>;
  whiteWidth?: number;
  height?: number;
};

/** Horizontally scrolling piano keyboard with scale marks and active keys. */
export function Keyboard({ from, to, onPress, marks, active, whiteWidth = 44, height = 170 }: Props) {
  const c = useTheme();
  const whites: number[] = [];
  for (let m = from; m <= to; m++) if (!isBlackKey(m)) whites.push(m);
  const blackW = whiteWidth * 0.62;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 4 }}>
      <View style={{ width: whites.length * whiteWidth, height }}>
        {whites.map((m, i) => {
          const on = active?.has(m);
          const mark = marks?.get(m);
          return (
            <Pressable
              key={m}
              accessibilityLabel={midiToLabel(m)}
              onPressIn={() => onPress?.(m)}
              style={[
                styles.white,
                {
                  left: i * whiteWidth,
                  width: whiteWidth - 2,
                  height,
                  backgroundColor: on ? c.primary : '#FFFDF7',
                  borderColor: c.border,
                },
              ]}>
              {mark ? <View style={[styles.dot, { backgroundColor: on ? c.onPrimary : c.primary }]} /> : null}
              {mark ? (
                <T variant="caption" style={{ color: on ? c.onPrimary : '#7A5A14', fontWeight: '800', fontSize: 11 }}>
                  {mark}
                </T>
              ) : null}
              <T variant="caption" style={{ color: on ? c.onPrimary : '#8C8170', fontSize: 10, marginTop: 2 }}>
                {m % 12 === 0 ? midiToLabel(m) : ''}
              </T>
            </Pressable>
          );
        })}
        {whites.map((m, i) => {
          const b = m + 1;
          if (b > to || !isBlackKey(b)) return null;
          const on = active?.has(b);
          const mark = marks?.get(b);
          return (
            <Pressable
              key={b}
              accessibilityLabel={midiToLabel(b)}
              onPressIn={() => onPress?.(b)}
              style={[
                styles.black,
                {
                  left: (i + 1) * whiteWidth - blackW / 2 - 1,
                  width: blackW,
                  height: height * 0.6,
                  backgroundColor: on ? c.primary : '#1A150C',
                },
              ]}>
              {mark ? (
                <T variant="caption" style={{ color: on ? c.onPrimary : '#F5C04A', fontWeight: '800', fontSize: 10 }}>
                  {mark}
                </T>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  white: {
    position: 'absolute',
    top: 0,
    borderWidth: 1,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  black: {
    position: 'absolute',
    top: 0,
    zIndex: 2,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4, marginBottom: 4 },
});
