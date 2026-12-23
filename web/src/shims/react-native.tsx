'use client';
/**
 * Browser stand-in for the parts of `react-native` the Oris screens use. Components render
 * DOM elements with React Native layout defaults (flex column, no shrink, border-box) and
 * accept React Native style objects, which `toCss` converts.
 */
import {
  createElement,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ForwardRefRenderFunction,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';

/* ------------------------------------------------------------------ */
/* Types (kept loose: they only need to accept what the screens pass)  */
/* ------------------------------------------------------------------ */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
export type ViewStyle = Record<string, Any>;
export type TextStyle = Record<string, Any>;
export type ImageStyle = Record<string, Any>;
export type StyleProp<T = ViewStyle> = T | null | undefined | false | '' | 0 | readonly StyleProp<T>[];
export type ColorValue = string;
export type DimensionValue = number | string;
export type LayoutRectangle = { x: number; y: number; width: number; height: number };
export type LayoutChangeEvent = { nativeEvent: { layout: LayoutRectangle } };
export type NativeScrollEvent = {
  contentOffset: { x: number; y: number };
  layoutMeasurement: { width: number; height: number };
  contentSize: { width: number; height: number };
};
export type NativeSyntheticEvent<T> = { nativeEvent: T };
export type GestureResponderEvent = { nativeEvent: Any; preventDefault?: () => void };

/**
 * forwardRef whose public props stay exactly `P`. React's own typing runs props through
 * Omit<P, 'ref'>, which collapses these index-signature prop types and loses the typed
 * callbacks (e.g. Pressable's `({ pressed }) => style`).
 */
export function refComponent<R, P>(render: ForwardRefRenderFunction<R, P>) {
  return forwardRef(render as ForwardRefRenderFunction<R, Any>) as unknown as ((props: P & { ref?: Ref<R> }) => ReactNode) & { displayName?: string };
}

type Common = {
  className?: string;
  style?: Any;
  children?: Any;
  testID?: string;
  accessibilityLabel?: string;
  accessibilityRole?: string;
  accessibilityState?: Any;
  accessibilityHint?: string;
  accessible?: boolean;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  onLayout?: (e: LayoutChangeEvent) => void;
  nativeID?: string;
};
export type ViewProps = Common & { [k: string]: unknown };
export type TextProps = Common & {
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
  minimumFontScale?: number;
  selectable?: boolean;
  onPress?: () => void;
  [k: string]: unknown;
};
export type PressableStateCallbackType = { pressed: boolean; hovered?: boolean };
export type PressableProps = Omit<Common, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle> | ((s: PressableStateCallbackType) => StyleProp<ViewStyle>);
  children?: ReactNode | ((s: PressableStateCallbackType) => ReactNode);
  onPress?: ((e: GestureResponderEvent) => void) | null;
  onPressIn?: (e: GestureResponderEvent) => void;
  onPressOut?: (e: GestureResponderEvent) => void;
  onLongPress?: (e: GestureResponderEvent) => void;
  delayLongPress?: number;
  disabled?: boolean | null;
  hitSlop?: Any;
  [k: string]: unknown;
};
export type ScrollViewProps = Common & {
  horizontal?: boolean;
  contentContainerStyle?: Any;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onMomentumScrollEnd?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  pagingEnabled?: boolean;
  showsVerticalScrollIndicator?: boolean;
  showsHorizontalScrollIndicator?: boolean;
  contentOffset?: { x: number; y: number };
  scrollEventThrottle?: number;
  [k: string]: unknown;
};

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */

function flattenInto(out: Record<string, Any>, style: Any) {
  if (!style) return;
  if (Array.isArray(style)) {
    for (const s of style) flattenInto(out, s);
    return;
  }
  if (typeof style === 'object') Object.assign(out, style);
}

export function flattenStyle(style: Any): Record<string, Any> {
  const out: Record<string, Any> = {};
  flattenInto(out, style);
  return out;
}

const px = (v: Any) => (typeof v === 'number' ? `${v}px` : v);

function transformToCss(t: Any): string | undefined {
  if (!t) return undefined;
  if (typeof t === 'string') return t;
  const parts: string[] = [];
  for (const step of t as Record<string, Any>[]) {
    for (const [k, v] of Object.entries(step)) {
      if (k === 'translateX' || k === 'translateY') parts.push(`${k}(${px(v)})`);
      else if (k === 'perspective') parts.push(`perspective(${px(v)})`);
      else if (k.startsWith('rotate') || k.startsWith('skew')) parts.push(`${k}(${typeof v === 'number' ? `${v}deg` : v})`);
      else parts.push(`${k}(${v})`);
    }
  }
  return parts.join(' ');
}

const DROP = new Set([
  'elevation',
  'shadowColor',
  'shadowOffset',
  'shadowOpacity',
  'shadowRadius',
  'textAlignVertical',
  'includeFontPadding',
  'writingDirection',
  'resizeMode',
  'tintColor',
  'overlayColor',
  'paddingHorizontal',
  'paddingVertical',
  'marginHorizontal',
  'marginVertical',
  'transform',
  'fontVariant',
  'flex',
  'lineHeight',
  'borderCurve',
]);

/** Converts a (possibly nested) React Native style into a CSSProperties object. */
export function toCss(style: Any): CSSProperties {
  const s = flattenStyle(style);
  const css: Record<string, Any> = {};
  // Shorthands first, so the specific sides (set below) win, as in React Native.
  if (s.padding !== undefined) css.padding = px(s.padding);
  if (s.margin !== undefined) css.margin = px(s.margin);
  if (s.paddingHorizontal !== undefined) css.paddingLeft = css.paddingRight = px(s.paddingHorizontal);
  if (s.paddingVertical !== undefined) css.paddingTop = css.paddingBottom = px(s.paddingVertical);
  if (s.marginHorizontal !== undefined) css.marginLeft = css.marginRight = px(s.marginHorizontal);
  if (s.marginVertical !== undefined) css.marginTop = css.marginBottom = px(s.marginVertical);
  for (const [k, v] of Object.entries(s)) {
    if (v === undefined || v === null || DROP.has(k) || k === 'padding' || k === 'margin') continue;
    css[k] = v;
  }
  if (s.flex !== undefined) {
    const f = Number(s.flex);
    css.flex = f > 0 ? `${f} 1 0%` : f === 0 ? '0 0 auto' : '0 1 auto';
  }
  if (typeof s.lineHeight === 'number') css.lineHeight = `${s.lineHeight}px`;
  else if (s.lineHeight !== undefined) css.lineHeight = s.lineHeight;
  if (s.transform) css.transform = transformToCss(s.transform);
  if (Array.isArray(s.fontVariant)) css.fontVariantNumeric = s.fontVariant.join(' ');
  if (s.shadowColor && (s.shadowOpacity ?? 0) > 0 && !s.boxShadow) {
    const o = s.shadowOffset ?? { width: 0, height: 0 };
    const pct = Math.round(Math.min(1, s.shadowOpacity) * 100);
    css.boxShadow = `${o.width ?? 0}px ${o.height ?? 0}px ${s.shadowRadius ?? 0}px color-mix(in srgb, ${s.shadowColor} ${pct}%, transparent)`;
  }
  if (typeof s.fontWeight === 'number') css.fontWeight = s.fontWeight;
  return css as CSSProperties;
}

export const StyleSheet = {
  create<T extends Record<string, Any>>(styles: T): T {
    return styles;
  },
  flatten: flattenStyle,
  compose: (a: Any, b: Any) => [a, b],
  hairlineWidth: 1,
  absoluteFill: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const,
  absoluteFillObject: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const,
};

/* ------------------------------------------------------------------ */
/* Shared plumbing                                                     */
/* ------------------------------------------------------------------ */

function useLayout(ref: React.RefObject<HTMLElement | null>, onLayout?: (e: LayoutChangeEvent) => void) {
  const cb = useRef(onLayout);
  useEffect(() => {
    cb.current = onLayout;
  });
  const has = !!onLayout;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!has || !el) return;
    let last = '';
    const fire = () => {
      const layout = { x: el.offsetLeft, y: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
      const key = `${layout.x},${layout.y},${layout.width},${layout.height}`;
      if (key === last) return;
      last = key;
      cb.current?.({ nativeEvent: { layout } });
    };
    fire();
    const ro = new ResizeObserver(fire);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [ref, has]);
}

function a11y(p: Common, extra?: { role?: string }) {
  return {
    'aria-label': p.accessibilityLabel,
    role: extra?.role ?? (p.accessibilityRole === 'button' ? 'button' : p.accessibilityRole === 'header' ? 'heading' : undefined),
    'data-testid': p.testID,
    id: p.nativeID,
  };
}

function pointerEventsStyle(pe?: string): CSSProperties | undefined {
  if (!pe || pe === 'auto') return undefined;
  if (pe === 'none' || pe === 'box-only') return { pointerEvents: 'none' };
  return undefined;
}

function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T) => {
    for (const r of refs) {
      if (!r) continue;
      if (typeof r === 'function') r(node);
      else (r as React.MutableRefObject<T>).current = node;
    }
  };
}

/* ------------------------------------------------------------------ */
/* Components                                                          */
/* ------------------------------------------------------------------ */

export const View = refComponent<HTMLDivElement, ViewProps>(function View(props, ref) {
  const { style, children, onLayout, pointerEvents, className } = props;
  const local = useRef<HTMLDivElement>(null);
  useLayout(local, onLayout);
  return (
    <div
      ref={mergeRefs(ref, local)}
      className={`rnv${pointerEvents === 'box-none' ? ' rn-box-none' : ''}${className ? ` ${className}` : ''}`}
      style={{ ...toCss(style), ...pointerEventsStyle(pointerEvents) }}
      {...a11y(props)}>
      {children}
    </div>
  );
});

export const Text = refComponent<HTMLSpanElement, TextProps>(function Text(props, ref) {
  const { style, children, numberOfLines, onPress, adjustsFontSizeToFit } = props;
  const clamp: CSSProperties =
    numberOfLines === 1
      ? { display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }
      : numberOfLines
        ? { display: '-webkit-box', WebkitLineClamp: numberOfLines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }
        : {};
  return (
    <span
      ref={ref}
      className={`rnt${adjustsFontSizeToFit ? ' rnt-fit' : ''}`}
      style={{ ...toCss(style), ...clamp, cursor: onPress ? 'pointer' : undefined }}
      onClick={onPress ? () => onPress() : undefined}
      {...a11y(props)}>
      {children}
    </span>
  );
});

export const Pressable = refComponent<HTMLDivElement, PressableProps>(function Pressable(props, ref) {
  const { style, children, onPress, onPressIn, onPressOut, onLongPress, delayLongPress = 500, disabled, onLayout, pointerEvents } = props;
  const [pressed, setPressed] = useState(false);
  const local = useRef<HTMLDivElement>(null);
  const longTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);
  useLayout(local, onLayout);
  const state = { pressed };
  const resolved = typeof style === 'function' ? style(state) : style;
  const kids = typeof children === 'function' ? children(state) : children;
  const end = (e: React.PointerEvent) => {
    if (longTimer.current) clearTimeout(longTimer.current);
    longTimer.current = null;
    if (pressed) {
      setPressed(false);
      onPressOut?.({ nativeEvent: e.nativeEvent });
    }
  };
  return (
    <div
      ref={mergeRefs(ref, local)}
      className={`rnv rnp${disabled ? ' rnp-disabled' : ''}`}
      style={{ ...toCss(resolved), ...pointerEventsStyle(pointerEvents) }}
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      {...a11y(props, { role: 'button' })}
      onPointerDown={(e) => {
        if (disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
        setPressed(true);
        longFired.current = false;
        onPressIn?.({ nativeEvent: e.nativeEvent });
        if (onLongPress) {
          longTimer.current = setTimeout(() => {
            longFired.current = true;
            onLongPress({ nativeEvent: e.nativeEvent });
          }, delayLongPress);
        }
      }}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onClick={(e) => {
        if (disabled || longFired.current) return;
        e.stopPropagation();
        onPress?.({ nativeEvent: e.nativeEvent, preventDefault: () => e.preventDefault() });
      }}
      onKeyDown={(e) => {
        if (disabled || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        onPress?.({ nativeEvent: e.nativeEvent });
      }}>
      {kids}
    </div>
  );
});

export const TouchableOpacity = Pressable;

export type ScrollViewHandle = {
  scrollTo: (o: { x?: number; y?: number; animated?: boolean } | number, x?: number, animated?: boolean) => void;
  scrollToEnd: (o?: { animated?: boolean }) => void;
  getScrollableNode: () => HTMLDivElement | null;
};

export const ScrollView = refComponent<ScrollViewHandle, ScrollViewProps>(function ScrollView(props, ref) {
  const {
    style,
    contentContainerStyle,
    children,
    horizontal,
    onScroll,
    onMomentumScrollEnd,
    pagingEnabled,
    showsVerticalScrollIndicator,
    showsHorizontalScrollIndicator,
    contentOffset,
    onLayout,
    scrollEnabled = true,
  } = props;
  const el = useRef<HTMLDivElement>(null);
  useLayout(el, onLayout);
  useImperativeHandle(ref, () => ({
    scrollTo(o, x, animated) {
      const opts = typeof o === 'number' ? { y: o, x, animated } : o;
      el.current?.scrollTo({ left: opts.x ?? el.current.scrollLeft, top: opts.y ?? el.current.scrollTop, behavior: opts.animated === false ? 'auto' : 'smooth' });
    },
    scrollToEnd(o) {
      const n = el.current;
      if (!n) return;
      n.scrollTo({ left: horizontal ? n.scrollWidth : 0, top: horizontal ? 0 : n.scrollHeight, behavior: o?.animated === false ? 'auto' : 'smooth' });
    },
    getScrollableNode: () => el.current,
  }));
  useLayoutEffect(() => {
    if (contentOffset && el.current) el.current.scrollTo({ left: contentOffset.x, top: contentOffset.y });
    // Initial offset only, as in React Native.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const ended = useRef<ReturnType<typeof setTimeout> | null>(null);
  const event = useCallback((): NativeSyntheticEvent<NativeScrollEvent> => {
    const n = el.current!;
    return {
      nativeEvent: {
        contentOffset: { x: n.scrollLeft, y: n.scrollTop },
        layoutMeasurement: { width: n.clientWidth, height: n.clientHeight },
        contentSize: { width: n.scrollWidth, height: n.scrollHeight },
      },
    };
  }, []);
  const hideBar = horizontal ? showsHorizontalScrollIndicator === false : showsVerticalScrollIndicator === false;
  const outer = toCss(style);
  return (
    <div
      ref={el}
      className={`rnv rns${horizontal ? ' rns-h' : ''}${hideBar ? ' rns-nobar' : ''}${pagingEnabled ? ' rns-paging' : ''}`}
      style={{
        ...outer,
        overflowX: horizontal && scrollEnabled ? 'auto' : 'hidden',
        overflowY: !horizontal && scrollEnabled ? 'auto' : 'hidden',
      }}
      {...a11y(props)}
      onScroll={() => {
        if (onScroll) onScroll(event());
        if (onMomentumScrollEnd) {
          if (ended.current) clearTimeout(ended.current);
          ended.current = setTimeout(() => onMomentumScrollEnd(event()), 140);
        }
      }}>
      <div className="rnv rns-content" style={{ ...(horizontal ? { flexDirection: 'row', width: 'max-content', minWidth: '100%' } : {}), ...toCss(contentContainerStyle) }}>
        {children}
      </div>
    </div>
  );
});

export const FlatList = function FlatList<T>({
  data,
  renderItem,
  keyExtractor,
  ...rest
}: ScrollViewProps & { data: readonly T[]; renderItem: (i: { item: T; index: number }) => ReactNode; keyExtractor?: (item: T, i: number) => string }) {
  return (
    <ScrollView {...rest}>
      {data.map((item, index) => (
        <div key={keyExtractor ? keyExtractor(item, index) : index} className="rnv">
          {renderItem({ item, index })}
        </div>
      ))}
    </ScrollView>
  );
};

export function ActivityIndicator({ color, size }: { color?: string; size?: 'small' | 'large' | number }) {
  const d = typeof size === 'number' ? size : size === 'large' ? 36 : 20;
  return <span className="rn-spinner" style={{ width: d, height: d, borderColor: color ?? 'currentColor', borderTopColor: 'transparent' }} aria-label="Loading" />;
}

export function Switch({
  value,
  onValueChange,
  trackColor,
  thumbColor,
  disabled,
  accessibilityLabel,
}: {
  value?: boolean;
  onValueChange?: (v: boolean) => void;
  trackColor?: { false?: string; true?: string };
  thumbColor?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  ios_backgroundColor?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!value}
      aria-label={accessibilityLabel}
      disabled={disabled}
      className="rn-switch"
      style={{ background: value ? (trackColor?.true ?? '#34C759') : (trackColor?.false ?? '#C9C2B2') }}
      onClick={() => onValueChange?.(!value)}>
      <span className="rn-switch-thumb" style={{ transform: `translateX(${value ? 20 : 0}px)`, background: thumbColor ?? '#fff' }} />
    </button>
  );
}

export const TextInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, Record<string, Any>>(function TextInput(props, ref) {
  const { style, value, defaultValue, onChangeText, onChange, placeholder, placeholderTextColor, onSubmitEditing, autoFocus, maxLength, multiline, editable = true, secureTextEntry, keyboardType, autoCapitalize, autoCorrect, onBlur, onFocus, returnKeyType } = props;
  const css = toCss(style);
  const common = {
    ref: ref as Any,
    className: 'rn-input',
    style: { ...css, ['--ph' as string]: placeholderTextColor },
    value,
    defaultValue,
    placeholder,
    autoFocus,
    maxLength,
    readOnly: !editable,
    autoCapitalize,
    autoCorrect: autoCorrect === false ? 'off' : undefined,
    enterKeyHint: returnKeyType,
    onBlur,
    onFocus,
    'aria-label': props.accessibilityLabel ?? placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onChangeText?.(e.target.value);
      onChange?.({ nativeEvent: { text: e.target.value } });
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !multiline) onSubmitEditing?.({ nativeEvent: { text: (e.target as HTMLInputElement).value } });
    },
  };
  if (multiline) return createElement('textarea', common);
  return createElement('input', { ...common, type: secureTextEntry ? 'password' : keyboardType === 'numeric' || keyboardType === 'number-pad' ? 'text' : 'text', inputMode: keyboardType === 'numeric' || keyboardType === 'number-pad' ? 'numeric' : keyboardType === 'email-address' ? 'email' : undefined });
});

export const KeyboardAvoidingView = View;
export const SafeAreaView = View;

const noopSubscribe = () => () => {};

export function Modal({ visible, children, onRequestClose, animationType, transparent }: { visible?: boolean; children?: ReactNode; onRequestClose?: () => void; animationType?: 'none' | 'fade' | 'slide'; transparent?: boolean; statusBarTranslucent?: boolean }) {
  // Portals need document.body, so render nothing on the server.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onRequestClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onRequestClose]);
  if (!mounted || !visible) return null;
  return createPortal(
    <div className={`rnv rn-modal rn-modal-${animationType ?? 'none'}`} style={{ background: transparent ? 'transparent' : 'var(--background)' }} role="dialog" aria-modal="true">
      {children}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ */
/* APIs                                                                */
/* ------------------------------------------------------------------ */

export const Platform = {
  OS: 'web' as 'web' | 'ios' | 'android',
  Version: 0,
  select<T>(spec: { web?: T; default?: T; ios?: T; android?: T; native?: T }): T | undefined {
    return 'web' in spec ? spec.web : spec.default;
  },
};

const SERVER_WINDOW = { width: 390, height: 844, scale: 1, fontScale: 1 };
let windowSnapshot = SERVER_WINDOW;
function readWindow() {
  if (typeof window === 'undefined') return SERVER_WINDOW;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (w !== windowSnapshot.width || h !== windowSnapshot.height) windowSnapshot = { width: w, height: h, scale: window.devicePixelRatio || 1, fontScale: 1 };
  return windowSnapshot;
}
function subscribeWindow(cb: () => void) {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
}
export function useWindowDimensions() {
  return useSyncExternalStore(subscribeWindow, readWindow, () => SERVER_WINDOW);
}
export const Dimensions = {
  get: (which?: 'window' | 'screen') => (void which, readWindow()),
  addEventListener: (event: string, cb: () => void) => (void event, { remove: subscribeWindow(cb) }),
};
export const PixelRatio = { get: () => (typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1), roundToNearestPixel: (n: number) => n };

function subscribeScheme(cb: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}
export function useColorScheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    subscribeScheme,
    () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    () => 'light',
  );
}
export const Appearance = { getColorScheme: () => (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') };

/** Small, theme-agnostic toast used where the native app relies on system UI. */
export function toast(message: string) {
  if (typeof document === 'undefined') return;
  const el = document.createElement('div');
  el.className = 'rn-toast';
  el.textContent = message;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('rn-toast-in'));
  setTimeout(() => {
    el.classList.remove('rn-toast-in');
    setTimeout(() => el.remove(), 300);
  }, 2400);
}

export const Share = {
  sharedAction: 'sharedAction',
  dismissedAction: 'dismissedAction',
  async share(content: { message?: string; title?: string; url?: string }): Promise<{ action: string }> {
    const text = content.message ?? '';
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: content.title, text, url: content.url });
        return { action: 'sharedAction' };
      } catch (e) {
        if ((e as Error)?.name === 'AbortError') return { action: 'dismissedAction' };
      }
    }
    try {
      await navigator.clipboard.writeText([text, content.url].filter(Boolean).join('\n'));
      toast('Copied. Paste it into WhatsApp or any chat.');
    } catch {
      window.prompt('Copy this message:', text);
    }
    return { action: 'sharedAction' };
  },
};

type AlertButton = { text?: string; onPress?: () => void; style?: 'default' | 'cancel' | 'destructive' };
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }
    const action = buttons.find((b) => b.style !== 'cancel') ?? buttons[buttons.length - 1];
    const cancel = buttons.find((b) => b.style === 'cancel');
    if (window.confirm(text)) action.onPress?.();
    else cancel?.onPress?.();
  },
};

export const Linking = {
  openURL: async (url: string) => {
    window.open(url, '_blank', 'noopener');
  },
  canOpenURL: async () => true,
  openSettings: async () => {},
};

export const Vibration = { vibrate: (p?: number | number[]) => navigator.vibrate?.(p ?? 400), cancel: () => navigator.vibrate?.(0) };
export const Keyboard = { dismiss: () => (document.activeElement as HTMLElement | null)?.blur() };
export const AppState = {
  currentState: 'active',
  addEventListener: (_: 'change', cb: (s: string) => void) => {
    const h = () => cb(document.visibilityState === 'visible' ? 'active' : 'background');
    document.addEventListener('visibilitychange', h);
    return { remove: () => document.removeEventListener('visibilitychange', h) };
  },
};
export const I18nManager = { isRTL: false };
export const InteractionManager = { runAfterInteractions: (fn: () => void) => ({ cancel: clearTimeout.bind(null, setTimeout(fn, 0)) }) };
