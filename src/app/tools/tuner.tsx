import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';

import { Button, Card, IconButton, Ionicons, Row, Screen, Segmented, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { usePitchDetector, type LiveReading } from '@/hooks/use-pitch-detector';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer } from '@/hooks/use-track-player';
import { playOneShot } from '@/lib/audio-engine';
import { midiToFreq, midiToLabel, noteName, octaveOf } from '@/lib/music';
import { noteEvents } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

const TRAIL = 140;

function CentsGauge({ cents, active }: { cents: number; active: boolean }) {
  const c = useTheme();
  const W = 300;
  const H = 160;
  const cx = W / 2;
  const cy = H - 10;
  const R = 130;
  const angle = ((Math.max(-50, Math.min(50, cents)) / 50) * 60 * Math.PI) / 180; // ±60°
  const inTune = Math.abs(cents) <= 10;
  const color = !active ? c.textTertiary : inTune ? c.success : Math.abs(cents) <= 25 ? c.primary : c.danger;
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      {Array.from({ length: 21 }, (_, i) => {
        const deg = -60 + i * 6;
        const major = i % 5 === 0;
        const [x1, y1] = pt(deg, R);
        const [x2, y2] = pt(deg, R - (major ? 16 : 9));
        return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 10 ? c.success : c.textTertiary} strokeWidth={major ? 2.5 : 1.5} strokeLinecap="round" />;
      })}
      {/* in-tune zone */}
      <Path d={`M ${pt(-12, R + 6).join(' ')} A ${R + 6} ${R + 6} 0 0 1 ${pt(12, R + 6).join(' ')}`} stroke={c.success} strokeOpacity={0.35} strokeWidth={6} fill="none" strokeLinecap="round" />
      <SvgText x={pt(-60, R + 16)[0]} y={pt(-60, R + 16)[1]} fill={c.textTertiary} fontSize={11} textAnchor="middle">
        ♭
      </SvgText>
      <SvgText x={pt(60, R + 16)[0]} y={pt(60, R + 16)[1]} fill={c.textTertiary} fontSize={11} textAnchor="middle">
        ♯
      </SvgText>
      <G rotation={(angle * 180) / Math.PI} origin={`${cx}, ${cy}`}>
        <Line x1={cx} y1={cy} x2={cx} y2={cy - R + 4} stroke={color} strokeWidth={3.5} strokeLinecap="round" />
      </G>
      <Circle cx={cx} cy={cy} r={8} fill={color} />
    </Svg>
  );
}

function PitchTrail({ trail, center, target }: { trail: (number | null)[]; center: number; target: number | null }) {
  const c = useTheme();
  const { width } = useWindowDimensions();
  const W = Math.min(width - 40, 680);
  const H = 190;
  const span = 12; // semitones visible
  const top = center + span / 2;
  const y = (m: number) => ((top - m) / span) * H;
  const x = (i: number) => (i / (TRAIL - 1)) * W;

  // Break polyline at silences
  const segments: string[] = [];
  let cur: string[] = [];
  trail.forEach((m, i) => {
    if (m == null || m > top || m < top - span) {
      if (cur.length > 1) segments.push(cur.join(' '));
      cur = [];
    } else cur.push(`${x(i).toFixed(1)},${y(m).toFixed(1)}`);
  });
  if (cur.length > 1) segments.push(cur.join(' '));

  const rows = Array.from({ length: span + 1 }, (_, i) => Math.round(top) - i);
  return (
    <Svg width={W} height={H}>
      {rows.map((m) => (
        <G key={m}>
          <Rect x={0} y={y(m) - H / span / 2} width={W} height={H / span} fill={[1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12) ? c.backgroundElement : 'transparent'} />
          <SvgText x={4} y={y(m) + 4} fill={c.textTertiary} fontSize={9.5}>
            {midiToLabel(m)}
          </SvgText>
        </G>
      ))}
      {target != null ? <Line x1={0} x2={W} y1={y(target)} y2={y(target)} stroke={c.success} strokeWidth={2} strokeDasharray="6 5" /> : null}
      {segments.map((pts, i) => (
        <Polyline key={i} points={pts} stroke={c.primary} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      ))}
    </Svg>
  );
}

export default function TunerScreen() {
  const c = useTheme();
  const { state } = useAppStore();
  const [trail, setTrail] = useState<(number | null)[]>(() => Array(TRAIL).fill(null));
  const [mode, setMode] = useState<'free' | 'target'>('free');
  const [target, setTarget] = useState(57); // A3

  const { reading, level, listening, error, start, stop } = usePitchDetector({
    a4: state.settings.a4,
    onReading: (r: LiveReading | null) => setTrail((t) => [...t.slice(1), r ? r.exact : null]),
  });
  usePracticeTimer(listening);

  useEffect(() => {
    if (listening) activateKeepAwakeAsync('tuner').catch(() => {});
    else deactivateKeepAwake('tuner').catch(() => {});
    return () => {
      deactivateKeepAwake('tuner').catch(() => {});
    };
  }, [listening]);

  const recent = trail.slice(-30).filter((m): m is number => m != null);
  const freeCenter = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : 60;
  const center = mode === 'target' ? target : freeCenter;

  const targetCents = reading ? Math.round((reading.exact - target) * 100) : 0;
  const shownCents = mode === 'target' ? targetCents : (reading?.cents ?? 0);
  const inTune = reading && Math.abs(shownCents) <= 10;

  return (
    <Screen edges={['bottom']}>
      <Segmented
        options={[
          { label: 'Free tuning', value: 'free' as const },
          { label: 'Match a note', value: 'target' as const },
        ]}
        value={mode}
        onChange={setMode}
      />

      <Card style={{ marginTop: Spacing.three, alignItems: 'center', paddingTop: Spacing.four }}>
        <Row align="flex-end" gap={2}>
          <T style={[styles.note, { color: reading ? (inTune ? c.success : c.text) : c.textTertiary }]}>{reading ? noteName(reading.midi) : '–'}</T>
          <T variant="heading" tone="secondary" style={{ marginBottom: 14 }}>
            {reading ? octaveOf(reading.midi) : ''}
          </T>
        </Row>
        <T variant="mono" tone="secondary">
          {reading ? `${reading.freq.toFixed(1)} Hz · ${shownCents > 0 ? '+' : ''}${shownCents}¢` : listening ? 'Sing or hum a note…' : 'Tap Start to listen'}
        </T>
        {mode === 'target' && reading ? (
          <T variant="callout" tone={inTune ? 'success' : 'primary'} style={{ marginTop: 4 }}>
            {inTune ? 'Perfect match!' : shownCents > 0 ? `Too high — come down to ${midiToLabel(target)}` : `Too low — come up to ${midiToLabel(target)}`}
          </T>
        ) : null}
        <CentsGauge cents={shownCents} active={!!reading} />
        {/* input level */}
        <View style={{ height: 4, width: '70%', backgroundColor: c.backgroundElement, borderRadius: 2, marginTop: 6 }}>
          <View style={{ height: 4, width: `${level * 100}%`, backgroundColor: c.primary, borderRadius: 2 }} />
        </View>
      </Card>

      {mode === 'target' ? (
        <Card style={{ marginTop: Spacing.three }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <T variant="overline" tone="tertiary">
                Target note
              </T>
              <T variant="title">{midiToLabel(target)}</T>
              <T variant="caption" tone="secondary">
                {midiToFreq(target, state.settings.a4).toFixed(1)} Hz
              </T>
            </View>
            <Row gap={10}>
              <IconButton icon="remove" onPress={() => setTarget((t) => Math.max(36, t - 1))} accessibilityLabel="Lower target" />
              <IconButton icon="volume-high" filled onPress={() => playOneShot(`ref-${target}`, noteEvents([target], { duration: 1.6 }))} accessibilityLabel="Play target" />
              <IconButton icon="add" onPress={() => setTarget((t) => Math.min(84, t + 1))} accessibilityLabel="Raise target" />
            </Row>
          </Row>
        </Card>
      ) : null}

      <Card style={{ marginTop: Spacing.three, paddingHorizontal: 0, alignItems: 'center', overflow: 'hidden' }}>
        <Row style={{ alignSelf: 'stretch', paddingHorizontal: Spacing.three, justifyContent: 'space-between', marginBottom: 8 }}>
          <T variant="overline" tone="tertiary">
            Pitch trail
          </T>
          <Ionicons name="trash-outline" size={18} color={c.textTertiary} onPress={() => setTrail(Array(TRAIL).fill(null))} />
        </Row>
        <PitchTrail trail={trail} center={center} target={mode === 'target' ? target : null} />
      </Card>

      {error ? (
        <T tone="danger" style={{ marginTop: Spacing.three, textAlign: 'center' }}>
          {error}
        </T>
      ) : null}

      <Button
        style={{ marginTop: Spacing.four }}
        title={listening ? 'Stop listening' : 'Start listening'}
        icon={listening ? 'stop' : 'mic'}
        variant={listening ? 'secondary' : 'gold'}
        onPress={() => (listening ? stop() : start())}
      />
      <T variant="caption" tone="tertiary" style={{ textAlign: 'center', marginTop: 10 }}>
        Green = within 10 cents. A smooth wave on the trail is healthy vibrato.
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 88, lineHeight: 96, fontWeight: '800', letterSpacing: -2 },
});
