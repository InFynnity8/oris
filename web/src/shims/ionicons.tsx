'use client';
/** Ionicons drawn from the same font and glyph map the mobile app ships (@expo/vector-icons). */
import type { CSSProperties } from 'react';

import glyphs from './ionicons-glyphs.json';
import { toCss } from './react-native';

export type IoniconName = keyof typeof glyphs;

type Props = {
  name: IoniconName;
  size?: number;
  color?: string;
  style?: unknown;
  accessibilityLabel?: string;
  onPress?: () => void;
  [k: string]: unknown;
};

function Ionicons({ name, size = 12, color, style, accessibilityLabel, onPress }: Props) {
  const code = (glyphs as Record<string, number>)[name] ?? (glyphs as Record<string, number>)['help-circle-outline'];
  const css: CSSProperties = {
    fontFamily: 'Ionicons',
    fontSize: size,
    lineHeight: `${size}px`,
    width: size,
    height: size,
    color,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontStyle: 'normal',
    fontWeight: 'normal',
    flexShrink: 0,
    userSelect: 'none',
    cursor: onPress ? 'pointer' : undefined,
    ...toCss(style),
  };
  return (
    <span
      onClick={onPress ? () => onPress() : undefined}
      aria-hidden={accessibilityLabel ? undefined : true} aria-label={accessibilityLabel} role={accessibilityLabel ? 'img' : undefined} style={css}>
      {String.fromCodePoint(code)}
    </span>
  );
}

Ionicons.glyphMap = glyphs;

export default Ionicons;
export { Ionicons };
