'use client';
/** react-native-svg → inline SVG. The props the screens pass are already SVG attributes in camelCase. */
import { createElement, type ReactNode } from 'react';

import { toCss } from './react-native';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = { children?: ReactNode; [k: string]: any };

const el = (tag: string) =>
  function SvgElement({ children, style, ...rest }: P) {
    return createElement(tag, { ...rest, style: style ? toCss(style) : undefined }, children);
  };

export default function Svg({ children, style, width, height, ...rest }: P) {
  return createElement(
    'svg',
    { xmlns: 'http://www.w3.org/2000/svg', width, height, ...rest, style: { display: 'block', overflow: 'visible', flexShrink: 0, ...(style ? toCss(style) : {}) } },
    children,
  );
}
export { Svg };
export const Circle = el('circle');
export const Rect = el('rect');
export const Line = el('line');
export const Path = el('path');
export const G = el('g');
export const Polyline = el('polyline');
export const Polygon = el('polygon');
export const Ellipse = el('ellipse');
export const Defs = el('defs');
export const Stop = el('stop');
export const LinearGradient = el('linearGradient');
export const RadialGradient = el('radialGradient');
export const ClipPath = el('clipPath');
export const Mask = el('mask');
export const TSpan = el('tspan');
export function Text({ children, style, ...rest }: P) {
  return createElement('text', { ...rest, style: { userSelect: 'none', ...(style ? toCss(style) : {}) } }, children);
}
