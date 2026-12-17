import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, IconButton, Row, Screen, SectionHeader, Segmented, T, useHaptics } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer, useTrackPlayer } from '@/hooks/use-track-player';
import { metronomeBar, type MetronomeConfig, type SynthEvent, type Subdivision } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

const METERS = [
  { label: '2/4', beats: 2, compound: false },
  { label: '3/4', beats: 3, compound: false },
  { label: '4/4', beats: 4, compound: false },
  { label: '6/8', beats: 2, compound: true },
  { label: '12/8', beats: 4, compound: true },
] as const;

const PRESETS = [
  { label: 'Worship ballad', bpm: 68 },
  { label: '12/8 gospel', bpm: 56 },
  { label: 'Mid praise', bpm: 100 },
  { label: 'Up-tempo', bpm: 128 },
  { label: 'Shout', bpm: 150 },
];

function tempoName(bpm: number) {
  if (bpm < 60) return 'Largo';
  if (bpm < 76) return 'Adagio';
  if (bpm < 108) return 'Andante · Moderato';
  if (bpm < 140) return 'Allegro';
  return 'Presto';
}

export default function MetronomeScreen() {
  const c = useTheme();
  const h = useHaptics();
  const { state, updateSettings } = useAppStore();
  const [bpm, setBpm] = useState(state.settings.metronomeBpm);
  const [meterIdx, setMeterIdx] = useState(2);
  const [sub, setSub] = useState<Subdivision>(1);
  const [accent, setAccent] = useState<MetronomeConfig['accent']>('downbeat');
  const track = useTrackPlayer();
  const taps = useRef<number[]>([]);
  usePracticeTimer(track.playing);

  const meter = METERS[meterIdx];
  const subdivision: Subdivision = meter.compound ? 3 : sub;

  const build = useMemo(() => {
    const bar = metronomeBar({ bpm, beatsPerBar: meter.beats, subdivision, accent });
    // Several bars per file keeps loop seams rare.
    const bars = Math.max(1, Math.ceil(4 / bar.length));
    const events: SynthEvent[] = [];
    for (let b = 0; b < bars; b++) for (const e of bar.events) events.push({ ...e, time: e.time + b * bar.length });
    return { events, length: bar.length * bars, barLen: bar.length, key: `met-${bpm}-${meter.label}-${subdivision}-${accent}` };
  }, [bpm, meter, subdivision, accent]);

  // Restart seamlessly when settings change during playback.
  useEffect(() => {
    if (track.playing) track.play(build.key, build.events, { length: build.length, loop: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [build.key]);

  useEffect(() => {
    if (track.playing) activateKeepAwakeAsync('metronome').catch(() => {});
    else deactivateKeepAwake('metronome').catch(() => {});
  }, [track.playing]);

  useEffect(() => () => updateSettings({ metronomeBpm: bpm }), [bpm, updateSettings]);

  const beatLen = 60 / bpm;
  const beat = track.playing ? Math.floor(((track.currentTime % build.barLen) + 0.0001) / beatLen) % meter.beats : -1;

  const changeBpm = (v: number) => setBpm(Math.max(30, Math.min(260, Math.round(v))));

  const tap = () => {
    h.tap();
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now].slice(-6);
    if (taps.current.length >= 2) {
      const diffs = taps.current.slice(1).map((t, i) => t - taps.current[i]);
      changeBpm(60000 / (diffs.reduce((a, b) => a + b, 0) / diffs.length));
    }
  };

  const toggle = () => {
    if (track.playing) track.stop();
    else track.play(build.key, build.events, { length: build.length, loop: true });
  };

  return (
    <Screen edges={['bottom']}>
      <Card style={{ alignItems: 'center', paddingVertical: Spacing.four }}>
        {/* Beat lights */}
        <Row gap={10} style={{ marginBottom: Spacing.three }}>
          {Array.from({ length: meter.beats }, (_, i) => {
            const on = i === beat;
            const accented = accent === 'downbeat' ? i === 0 : accent === 'backbeat' ? i % 2 === 1 : false;
            return (
              <View
                key={i}
                style={{
                  width: accented ? 22 : 18,
                  height: accented ? 22 : 18,
                  borderRadius: 11,
                  backgroundColor: on ? c.primary : c.backgroundSelected,
                  transform: [{ scale: on ? 1.25 : 1 }],
                }}
              />
            );
          })}
        </Row>
        <T variant="overline" tone="tertiary">
          {meter.compound ? 'Dotted-quarter BPM' : 'BPM'}
        </T>
        <T style={[styles.bpm, { color: c.text }]}>{bpm}</T>
        <T variant="callout" tone="primary">
          {tempoName(bpm)}
        </T>
        <Row gap={10} style={{ marginTop: Spacing.three }}>
          <IconButton icon="play-back" onPress={() => changeBpm(bpm - 5)} accessibilityLabel="Minus 5 BPM" />
          <IconButton icon="remove" onPress={() => changeBpm(bpm - 1)} accessibilityLabel="Minus 1 BPM" />
          <Pressable onPress={tap} style={({ pressed }) => [styles.tap, { backgroundColor: pressed ? c.primary : c.accentSoft }]}>
            <T variant="subheading" tone="primary">
              TAP
            </T>
          </Pressable>
          <IconButton icon="add" onPress={() => changeBpm(bpm + 1)} accessibilityLabel="Plus 1 BPM" />
          <IconButton icon="play-forward" onPress={() => changeBpm(bpm + 5)} accessibilityLabel="Plus 5 BPM" />
        </Row>
      </Card>

      <Button style={{ marginTop: Spacing.three }} title={track.playing ? 'Stop' : 'Start'} icon={track.playing ? 'stop' : 'play'} variant={track.playing ? 'secondary' : 'gold'} onPress={toggle} />

      <SectionHeader title="Time signature" />
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {METERS.map((m, i) => (
          <Chip key={m.label} label={m.label} selected={i === meterIdx} onPress={() => setMeterIdx(i)} />
        ))}
      </Row>

      <SectionHeader title="Subdivision" />
      {meter.compound ? (
        <T variant="callout" tone="secondary">
          Compound meters click each beat in three — the rolling gospel triplet feel.
        </T>
      ) : (
        <Segmented<Subdivision>
          options={[
            { label: '♩', value: 1 },
            { label: '♪♪', value: 2 },
            { label: '3', value: 3 },
            { label: '♬♬', value: 4 },
          ]}
          value={sub}
          onChange={setSub}
        />
      )}

      <SectionHeader title="Accent" />
      <Segmented<MetronomeConfig['accent']>
        options={[
          { label: 'Beat 1', value: 'downbeat' },
          { label: '2 & 4', value: 'backbeat' },
          { label: 'None', value: 'none' },
        ]}
        value={accent}
        onChange={setAccent}
      />

      <SectionHeader title="Gospel tempo presets" />
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {PRESETS.map((p) => (
          <Chip
            key={p.label}
            label={`${p.label} · ${p.bpm}`}
            selected={bpm === p.bpm}
            onPress={() => {
              changeBpm(p.bpm);
              if (p.label.startsWith('12/8')) setMeterIdx(4);
            }}
          />
        ))}
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bpm: { fontSize: 84, lineHeight: 92, fontWeight: '800', letterSpacing: -2, fontVariant: ['tabular-nums'] },
  tap: { width: 76, height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
