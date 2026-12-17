import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type ScrollViewProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Stop, LinearGradient as SvgGradient } from 'react-native-svg';

import { LevelColors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import type { Level } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/state/app-store';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export { Ionicons };

/* ------------------------------------------------------------------ */
/* Haptics                                                             */
/* ------------------------------------------------------------------ */

export function useHaptics() {
  const { state } = useAppStore();
  const on = state.settings.haptics && Platform.OS !== 'web';
  return {
    tap: () => on && Haptics.selectionAsync().catch(() => {}),
    impact: () => on && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}),
    success: () => on && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
    error: () => on && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
  };
}

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */

type Variant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'callout' | 'caption' | 'overline' | 'mono';
type Tone = 'default' | 'secondary' | 'tertiary' | 'primary' | 'onPrimary' | 'danger' | 'success';

export function T({ variant = 'body', tone = 'default', style, ...rest }: TextProps & { variant?: Variant; tone?: Tone }) {
  const c = useTheme();
  const color =
    tone === 'secondary'
      ? c.textSecondary
      : tone === 'tertiary'
        ? c.textTertiary
        : tone === 'primary'
          ? c.primary
          : tone === 'onPrimary'
            ? c.onPrimary
            : tone === 'danger'
              ? c.danger
              : tone === 'success'
                ? c.success
                : c.text;
  return <Text style={[type[variant], { color }, style]} {...rest} />;
}

const type = StyleSheet.create({
  display: { fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5 },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15.5, lineHeight: 23, fontWeight: '400' },
  callout: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  caption: { fontSize: 12.5, lineHeight: 17, fontWeight: '500' },
  overline: { fontSize: 11.5, lineHeight: 15, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  mono: { fontSize: 14, fontVariant: ['tabular-nums'], fontWeight: '600' },
});

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

export function Screen({
  children,
  scroll = true,
  padded = true,
  edges = ['top'],
  contentStyle,
  ...rest
}: ScrollViewProps & { scroll?: boolean; padded?: boolean; edges?: ('top' | 'bottom')[]; contentStyle?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  // The top inset is applied to a fixed outer view so content never scrolls under the status bar.
  const topInset = edges.includes('top') ? insets.top : 0;
  const pad: ViewStyle = {
    paddingTop: edges.includes('top') ? Spacing.two : Spacing.three,
    paddingBottom: (edges.includes('bottom') ? insets.bottom : 0) + Spacing.six,
    paddingHorizontal: padded ? Spacing.three + 4 : 0,
  };
  const inner = <View style={[styles.contentWidth, contentStyle]}>{children}</View>;
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.background, paddingTop: topInset }]}><View style={[{ flex: 1 }, pad]}>{inner}</View></View>;
  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: topInset }}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={pad}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        {...rest}>
        {inner}
      </ScrollView>
    </View>
  );
}

export function Row({ children, gap = Spacing.two, style, align = 'center' }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle>; align?: ViewStyle['alignItems'] }) {
  return <View style={[{ flexDirection: 'row', alignItems: align, gap }, style]}>{children}</View>;
}

export function Spacer({ h = Spacing.three }: { h?: number }) {
  return <View style={{ height: h }} />;
}

export function Card({
  children,
  style,
  onPress,
  variant = 'default',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  variant?: 'default' | 'soft' | 'outline';
}) {
  const c = useTheme();
  const h = useHaptics();
  const base: ViewStyle = {
    backgroundColor: variant === 'soft' ? c.accentSoft : variant === 'outline' ? 'transparent' : c.surface,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: variant === 'soft' ? 'transparent' : c.border,
    padding: Spacing.three,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      onPress={() => {
        h.tap();
        onPress();
      }}
      style={({ pressed }) => [base, style, pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] }]}>
      {children}
    </Pressable>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: Spacing.four, marginBottom: Spacing.two + 4 }}>
      <T variant="heading">{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <T variant="callout" tone="primary">
            {action}
          </T>
        </Pressable>
      ) : null}
    </Row>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons & controls                                                  */
/* ------------------------------------------------------------------ */

export function Button({
  title,
  onPress,
  icon,
  variant = 'gold',
  size = 'lg',
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress?: () => void;
  icon?: IconName;
  variant?: 'gold' | 'secondary' | 'ghost' | 'danger';
  size?: 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  const h = useHaptics();
  const height = size === 'lg' ? 54 : 44;
  const fg = variant === 'gold' ? c.onPrimary : variant === 'danger' ? c.danger : variant === 'ghost' ? c.primary : c.text;
  const content = (
    <Row gap={8} style={{ justifyContent: 'center', height, paddingHorizontal: Spacing.four }}>
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={size === 'lg' ? 20 : 18} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: size === 'lg' ? 16.5 : 15, fontWeight: '700', letterSpacing: 0.1 }}>{title}</Text>
    </Row>
  );
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={() => {
        h.impact();
        onPress?.();
      }}
      style={({ pressed }) => [
        { borderRadius: Radius.pill, overflow: 'hidden', opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
        variant === 'secondary' && { backgroundColor: c.backgroundElement },
        variant === 'danger' && { backgroundColor: c.backgroundElement },
        pressed && { transform: [{ scale: 0.98 }] },
        style,
      ]}>
      {variant === 'gold' ? (
        <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

export function IconButton({ icon, onPress, size = 44, filled, accessibilityLabel }: { icon: IconName; onPress: () => void; size?: number; filled?: boolean; accessibilityLabel?: string }) {
  const c = useTheme();
  const h = useHaptics();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      onPress={() => {
        h.tap();
        onPress();
      }}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: filled ? c.primary : c.backgroundElement,
        opacity: pressed ? 0.75 : 1,
      })}>
      <Ionicons name={icon} size={size * 0.48} color={filled ? c.onPrimary : c.text} />
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  const c = useTheme();
  const h = useHaptics();
  return (
    <Pressable
      onPress={() => {
        h.tap();
        onPress?.();
      }}
      style={({ pressed }) => ({
        paddingHorizontal: 14,
        height: 36,
        borderRadius: Radius.pill,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: selected ? c.primary : c.backgroundElement,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: selected ? c.primary : c.border,
        opacity: pressed ? 0.8 : 1,
      })}>
      {icon ? <Ionicons name={icon} size={15} color={selected ? c.onPrimary : c.textSecondary} /> : null}
      <Text style={{ color: selected ? c.onPrimary : c.text, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<V extends string | number>({ options, value, onChange }: { options: { label: string; value: V }[]; value: V; onChange: (v: V) => void }) {
  const c = useTheme();
  const h = useHaptics();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.backgroundElement, borderRadius: Radius.md, padding: 3 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => {
              h.tap();
              onChange(o.value);
            }}
            style={{
              flex: 1,
              paddingVertical: 9,
              borderRadius: Radius.md - 3,
              alignItems: 'center',
              backgroundColor: active ? c.surface : 'transparent',
              boxShadow: active ? '0 1px 3px rgba(0,0,0,0.12)' : undefined,
            }}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ fontWeight: active ? '700' : '500', color: active ? c.text : c.textSecondary, fontSize: 13.5, paddingHorizontal: 4 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Display                                                             */
/* ------------------------------------------------------------------ */

export function LevelBadge({ level }: { level: Level }) {
  const color = LevelColors[level];
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.pill, backgroundColor: color + '22' }}>
      <Text style={{ color, fontSize: 11, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' }}>{level}</Text>
    </View>
  );
}

export function IconTile({ icon, size = 44, tint }: { icon: IconName; size?: number; tint?: string }) {
  const c = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: (tint ?? c.primary) + '22', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.5} color={tint ?? c.primary} />
    </View>
  );
}

export function GoldTile({ icon, size = 48 }: { icon: IconName; size?: number }) {
  const c = useTheme();
  return (
    <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size * 0.3, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.5} color={c.onPrimary} />
    </LinearGradient>
  );
}

export function ProgressRing({ progress, size = 64, stroke = 7, children }: { progress: number; size?: number; stroke?: number; children?: ReactNode }) {
  const c = useTheme();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={c.gradient[0]} />
            <Stop offset="1" stopColor={c.gradient[2]} />
          </SvgGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={c.backgroundSelected} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - p)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function ProgressBar({ progress, height = 6 }: { progress: number; height?: number }) {
  const c = useTheme();
  return (
    <View style={{ height, borderRadius: height, backgroundColor: c.backgroundSelected, overflow: 'hidden' }}>
      <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%`, height }} />
    </View>
  );
}

export function ListRow({
  icon,
  title,
  subtitle,
  right,
  onPress,
  last,
}: {
  icon?: IconName;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: PressableProps['onPress'];
  last?: boolean;
}) {
  const c = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <Row gap={14} style={{ paddingVertical: 13, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
        {icon ? <IconTile icon={icon} size={34} /> : null}
        <View style={{ flex: 1 }}>
          <T variant="subheading">{title}</T>
          {subtitle ? (
            <T variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {subtitle}
            </T>
          ) : null}
        </View>
        {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={c.textTertiary} /> : null)}
      </Row>
    </Pressable>
  );
}

export function Bullet({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const c = useTheme();
  return (
    <Row align="flex-start" gap={10} style={{ marginTop: 6 }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.primary, marginTop: 9 }} />
      <T style={[{ flex: 1 }, style]}>{children}</T>
    </Row>
  );
}

const styles = StyleSheet.create({
  contentWidth: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
});
