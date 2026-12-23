'use client';
/**
 * The slice of react-native-reanimated the screens use:
 * - layout `entering` animations (FadeIn, FadeInUp/Down, ZoomIn, SlideInDown …) as CSS keyframes
 *   on the standalone `translate`/`scale` properties, so they never clobber an element's own transform;
 * - shared values + useAnimatedStyle + withTiming/withDelay/withSequence/withRepeat, run on
 *   requestAnimationFrame and written straight to the element's style (no React re-renders).
 */
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

import { flattenStyle, ScrollView, Text, toCss, View } from './react-native';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/* ------------------------------------------------------------------ */
/* Easing                                                              */
/* ------------------------------------------------------------------ */

type EasingFn = ((t: number) => number) & { css?: string };
const named = (fn: (t: number) => number, css?: string): EasingFn => Object.assign(fn, { css });

export const Easing = {
  linear: named((t) => t, 'linear'),
  ease: named((t) => t * t * (3 - 2 * t), 'ease'),
  quad: named((t) => t * t),
  cubic: named((t) => t * t * t),
  sin: named((t) => 1 - Math.cos((t * Math.PI) / 2)),
  exp: named((t) => (t === 0 ? 0 : Math.pow(2, 10 * (t - 1)))),
  circle: named((t) => 1 - Math.sqrt(1 - t * t)),
  back: (s = 1.70158) => named((t) => t * t * ((s + 1) * t - s)),
  bezier: (x1: number, y1: number, x2: number, y2: number) => named((t) => cubicBezier(x1, y1, x2, y2, t), `cubic-bezier(${x1},${y1},${x2},${y2})`),
  in: (fn: EasingFn) => named((t) => fn(t), fn === Easing.cubic ? 'cubic-bezier(0.32,0,0.67,0)' : fn === Easing.quad ? 'cubic-bezier(0.11,0,0.5,0)' : 'ease-in'),
  out: (fn: EasingFn) => named((t) => 1 - fn(1 - t), fn === Easing.cubic ? 'cubic-bezier(0.33,1,0.68,1)' : fn === Easing.quad ? 'cubic-bezier(0.5,1,0.89,1)' : 'ease-out'),
  inOut: (fn: EasingFn) => named((t) => (t < 0.5 ? fn(t * 2) / 2 : 1 - fn((1 - t) * 2) / 2), 'ease-in-out'),
};

function cubicBezier(x1: number, y1: number, x2: number, y2: number, t: number) {
  // Solve x(u) = t by Newton iterations, then return y(u).
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-6) break;
    u -= x / dx;
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

/* ------------------------------------------------------------------ */
/* Entering animations                                                 */
/* ------------------------------------------------------------------ */

class Entering {
  constructor(
    readonly name: string,
    readonly ms = 300,
    readonly wait = 0,
    readonly ease: string = 'cubic-bezier(0.22,0.8,0.3,1)',
  ) {}
  duration(ms: number) {
    return new Entering(this.name, ms, this.wait, this.ease);
  }
  delay(ms: number) {
    return new Entering(this.name, this.ms, ms, this.ease);
  }
  easing(fn: EasingFn) {
    return new Entering(this.name, this.ms, this.wait, fn.css ?? this.ease);
  }
  springify() {
    return new Entering(this.name, this.ms, this.wait, 'cubic-bezier(0.34,1.4,0.64,1)');
  }
  damping() {
    return this;
  }
  stiffness() {
    return this;
  }
  withInitialValues() {
    return this;
  }
}

const builder = (name: string, ms?: number) => new Entering(name, ms);

export const FadeIn = builder('fade-in');
export const FadeInUp = builder('fade-in-up');
export const FadeInDown = builder('fade-in-down');
export const FadeInLeft = builder('fade-in-left');
export const FadeInRight = builder('fade-in-right');
export const ZoomIn = builder('zoom-in');
export const SlideInDown = builder('slide-in-down');
export const SlideInUp = builder('slide-in-up');
export const SlideInRight = builder('slide-in-right');
export const BounceIn = builder('zoom-in', 450).springify();
export const FadeOut = builder('none');
export const FadeOutDown = builder('none');
export const FadeOutUp = builder('none');
export const ZoomOut = builder('none');
export const SlideOutDown = builder('none');
export const LinearTransition = builder('none');
export const Layout = LinearTransition;

/* ------------------------------------------------------------------ */
/* Shared values                                                       */
/* ------------------------------------------------------------------ */

type Animator = (from: number) => (now: number) => { v: number; done: boolean };
type AnimationSpec = { __anim: Animator };
const isAnim = (v: Any): v is AnimationSpec => !!v && typeof v === 'object' && '__anim' in v;

let tracking: Set<SharedValue<Any>> | null = null;

export class SharedValue<T> {
  private _v: T;
  private raf = 0;
  readonly listeners = new Set<() => void>();
  constructor(v: T) {
    this._v = v;
  }
  get value(): T {
    tracking?.add(this);
    return this._v;
  }
  set value(next: T | AnimationSpec) {
    cancelAnimationFrame(this.raf);
    if (isAnim(next)) {
      const stepper = next.__anim(Number(this._v) || 0);
      const tick = (now: number) => {
        const { v, done } = stepper(now);
        this._v = v as T;
        this.emit();
        if (!done) this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    } else {
      this._v = next;
      this.emit();
    }
  }
  get() {
    return this.value;
  }
  set(v: T | AnimationSpec) {
    this.value = v;
  }
  cancel() {
    cancelAnimationFrame(this.raf);
  }
  private emit() {
    for (const l of this.listeners) l();
  }
}

export function useSharedValue<T>(initial: T): SharedValue<T> {
  const [sv] = useState(() => new SharedValue(initial));
  useEffect(() => () => sv.cancel(), [sv]);
  return sv;
}

export function cancelAnimation(sv: SharedValue<Any>) {
  sv.cancel();
}

export function withTiming(to: number, cfg: { duration?: number; easing?: EasingFn } = {}, done?: (finished: boolean) => void): Any {
  const duration = cfg.duration ?? 300;
  const ease = cfg.easing ?? Easing.inOut(Easing.quad);
  return {
    __anim: (from: number) => {
      let start = -1;
      return (now: number) => {
        if (start < 0) start = now;
        const p = duration <= 0 ? 1 : Math.min(1, (now - start) / duration);
        if (p >= 1) done?.(true);
        return { v: from + (to - from) * ease(p), done: p >= 1 };
      };
    },
  } satisfies AnimationSpec;
}

export const withSpring = (to: number, cfg: { duration?: number } = {}) => withTiming(to, { duration: cfg.duration ?? 450, easing: Easing.bezier(0.34, 1.4, 0.64, 1) });

export function withDelay(ms: number, anim: AnimationSpec): Any {
  return {
    __anim: (from: number) => {
      let start = -1;
      let inner: ReturnType<Animator> | null = null;
      return (now: number) => {
        if (start < 0) start = now;
        if (now - start < ms) return { v: from, done: false };
        inner ??= anim.__anim(from);
        return inner(now);
      };
    },
  } satisfies AnimationSpec;
}

export function withSequence(...anims: AnimationSpec[]): Any {
  return {
    __anim: (from: number) => {
      let i = 0;
      let cur = anims[0]?.__anim(from);
      let last = from;
      return (now: number) => {
        if (!cur) return { v: last, done: true };
        const r = cur(now);
        last = r.v;
        if (r.done) {
          i++;
          cur = anims[i]?.__anim(last);
          return { v: last, done: !cur };
        }
        return r;
      };
    },
  } satisfies AnimationSpec;
}

export function withRepeat(anim: AnimationSpec, count = 2, reverse = false): Any {
  return {
    __anim: (from: number) => {
      let n = 0;
      let cur = anim.__anim(from);
      let origin = from;
      return (now: number) => {
        const r = cur(now);
        if (!r.done) return r;
        n++;
        if (count > 0 && n >= count) return { v: r.v, done: true };
        // A forward-only sequence restarts from its start; `reverse` plays it back.
        const restartFrom = reverse ? r.v : origin;
        if (!reverse) origin = from;
        cur = anim.__anim(restartFrom);
        return { v: restartFrom, done: false };
      };
    },
  } satisfies AnimationSpec;
}

type AnimatedStyle = { __animatedStyle: true; id: number; compute: () => Record<string, Any>; deps: () => Set<SharedValue<Any>> };
const isAnimatedStyle = (s: Any): s is AnimatedStyle => !!s && typeof s === 'object' && s.__animatedStyle === true;

let nextStyleId = 1;

export function useAnimatedStyle(fn: () => Record<string, Any>, deps?: unknown[]): Any {
  void deps;
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });
  // A stable handle: the animated component reads the latest worklet through it.
  const [style] = useState<AnimatedStyle>(() => ({
    __animatedStyle: true,
    id: nextStyleId++,
    compute: () => fnRef.current(),
    deps: () => {
      tracking = new Set();
      try {
        fnRef.current();
      } finally {
        // Always stop tracking, even if the worklet throws.
      }
      const d = tracking;
      tracking = null;
      return d;
    },
  }));
  return style;
}

export const useDerivedValue = <T,>(fn: () => T) => ({ get value() {
  return fn();
} });
export const runOnJS = <F extends (...a: Any[]) => Any>(f: F) => f;
export const interpolate = (x: number, input: number[], output: number[]) => {
  if (x <= input[0]) return output[0];
  for (let i = 1; i < input.length; i++) {
    if (x <= input[i]) {
      const t = (x - input[i - 1]) / (input[i] - input[i - 1]);
      return output[i - 1] + t * (output[i] - output[i - 1]);
    }
  }
  return output[output.length - 1];
};

/* ------------------------------------------------------------------ */
/* Animated components                                                 */
/* ------------------------------------------------------------------ */

function splitStyle(style: Any): { plain: Any[]; animated: AnimatedStyle[] } {
  const plain: Any[] = [];
  const animated: AnimatedStyle[] = [];
  const walk = (s: Any) => {
    if (!s) return;
    if (Array.isArray(s)) s.forEach(walk);
    else if (isAnimatedStyle(s)) animated.push(s);
    else plain.push(s);
  };
  walk(style);
  return { plain, animated };
}

/** Applies animated styles straight to the element (no re-render per frame); returns a ref callback. */
function useAnimatedStyles(plain: Any[], animated: AnimatedStyle[]) {
  const el = useRef<HTMLElement | null>(null);
  const attach = useCallback((n: HTMLElement | null) => {
    el.current = n;
  }, []);
  const plainRef = useRef(plain);
  const animatedRef = useRef(animated);
  useLayoutEffect(() => {
    plainRef.current = plain;
    animatedRef.current = animated;
  });
  const key = animated.map((a) => a.id).join(',');
  useLayoutEffect(() => {
    const animated = animatedRef.current;
    if (!animated.length) return;
    const apply = () => {
      const node = el.current;
      if (!node) return;
      // Animated values override the static transform, so merge them as React Native does.
      const merged = flattenStyle([...plainRef.current, ...animated.map((a) => a.compute())]);
      const css = toCss(merged) as Record<string, Any>;
      for (const key of Object.keys(flattenStyle(animated.map((a) => a.compute())))) {
        const cssKey = key === 'fontVariant' ? 'fontVariantNumeric' : key;
        const v = css[cssKey] ?? (key === 'transform' ? css.transform : undefined);
        (node.style as Any)[cssKey] = typeof v === 'number' && cssKey !== 'opacity' && cssKey !== 'zIndex' && cssKey !== 'flex' ? `${v}px` : (v ?? '');
      }
    };
    apply();
    const unsubs: (() => void)[] = [];
    for (const a of animated) {
      for (const sv of a.deps()) {
        sv.listeners.add(apply);
        unsubs.push(() => sv.listeners.delete(apply));
      }
    }
    return () => unsubs.forEach((u) => u());
  }, [key]);
  return attach;
}

function enteringProps(entering?: Entering) {
  if (!entering || entering.name === 'none') return {};
  return {
    className: `ra-enter ra-${entering.name}`,
    style: { animationDuration: `${entering.ms}ms`, animationDelay: `${entering.wait}ms`, animationTimingFunction: entering.ease },
  };
}

type AnimatedProps = { entering?: Entering; exiting?: Entering; layout?: Any; style?: Any; children?: ReactNode; [k: string]: Any };

function createAnimated(Base: Any) {
  return forwardRef<HTMLElement, AnimatedProps>(function AnimatedComponent({ entering, exiting, layout, style, ...rest }, ref) {
    void exiting;
    void layout;
    const { plain, animated } = splitStyle(style);
    const attach = useAnimatedStyles(plain, animated);
    const enter = enteringProps(entering);
    const setRef = (n: HTMLElement | null) => {
      attach(n);
      if (typeof ref === 'function') ref(n);
      else if (ref) ref.current = n;
    };
    return <Base ref={setRef} className={enter.className} style={[...plain, enter.style]} {...rest} />;
  });
}

const Animated = {
  View: createAnimated(View),
  Text: createAnimated(Text),
  ScrollView: createAnimated(ScrollView),
  createAnimatedComponent: (C: Any) => createAnimated(C),
};

export default Animated;
