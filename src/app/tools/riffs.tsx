import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Bullet, Button, Card, Chip, LevelBadge, Row, Screen, SectionHeader, Segmented, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import type { Level } from '@/data/types';
import { voiceTypeById } from '@/data/voice-types';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer, useTrackPlayer } from '@/hooks/use-track-player';
import { midiToLabel, NOTE_NAMES_FLAT } from '@/lib/music';
import type { SynthEvent } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

type Run = { id: string; name: string; level: Level; degrees: string[]; semis: number[]; note: string };

const RUNS: Run[] = [
  { id: 'penta-down', name: 'Pentatonic Descent', level: 'intermediate', degrees: ['8', '6', '5', '3', '2', '1'], semis: [12, 9, 7, 4, 2, 0], note: 'The most-used gospel run. Land firmly on 1.' },
  { id: 'three-cell', name: '3-2-1 Cell with Turn', level: 'intermediate', degrees: ['3', '2', '1', '6̣', '1'], semis: [4, 2, 0, -3, 0], note: 'Dip to the 6 below and come home: a classic ending lick.' },
  { id: 'gospel-turn', name: 'Gospel Turn', level: 'advanced', degrees: ['5', '6', '5', '3', '♭3', '2', '1'], semis: [7, 9, 7, 4, 3, 2, 0], note: 'The ♭3 → 2 → 1 slide gives instant gospel flavour.' },
  { id: 'major-blues-climb', name: 'Major Blues Climb', level: 'advanced', degrees: ['1', '2', '♭3', '3', '5', '6', '8'], semis: [0, 2, 3, 4, 7, 9, 12], note: 'Ascending runs build excitement into a big note.' },
  { id: 'blues-down', name: 'Blues Scale Descent', level: 'pro', degrees: ['8', '♭7', '5', '♭5', '4', '♭3', '1'], semis: [12, 10, 7, 6, 5, 3, 0], note: 'Gritty minor-blues run for vamps and shout choruses.' },
  { id: 'double-cell', name: 'Double Pentatonic Cascade', level: 'pro', degrees: ['8', '6', '5', '6', '5', '3', '2', '3', '2', '1'], semis: [12, 9, 7, 9, 7, 4, 2, 4, 2, 0], note: 'Overlapping 3-note cells: the "waterfall" sound.' },
];

const SPEEDS = [
  { label: '50%', value: 0.5 },
  { label: '75%', value: 0.75 },
  { label: '100%', value: 1 },
  { label: '125%', value: 1.25 },
];

export default function RiffBuilder() {
  const c = useTheme();
  const { state } = useAppStore();
  const vt = voiceTypeById(state.voiceType);
  const [runId, setRunId] = useState(RUNS[0].id);
  const [keyPc, setKeyPc] = useState(((vt?.tessitura[0] ?? 55) + 0) % 12);
  const [speed, setSpeed] = useState(0.5);
  const track = useTrackPlayer();
  usePracticeTimer(track.playing);

  const run = RUNS.find((r) => r.id === runId)!;
  // Place the root so the run sits inside the singer's comfort zone.
  const root = useMemo(() => {
    const low = vt?.tessitura[0] ?? 55;
    let r = low - (low % 12) + keyPc;
    if (r < low - 2) r += 12;
    return r;
  }, [vt, keyPc]);

  const build = useMemo(() => {
    const beat = 60 / 80; // 80 BPM pulse, runs in 16ths scaled by speed
    const noteDur = beat / 4 / speed;
    const events: SynthEvent[] = [];
    // count-in: two clicks, then chord + run, then rest, run again (2x)
    events.push({ time: 0, duration: 0.04, voice: 'clickHigh' }, { time: beat, duration: 0.04, voice: 'clickMid' });
    let t = beat * 2;
    for (let rep = 0; rep < 2; rep++) {
      for (const iv of [0, 4, 7]) events.push({ time: t, midi: root - 12 + iv, duration: beat * 2, voice: 'pad', velocity: 0.35 });
      run.semis.forEach((s, i) => events.push({ time: t + i * noteDur, midi: root + s, duration: noteDur * 0.92, voice: 'piano', velocity: i === 0 ? 0.9 : 0.75 }));
      t += Math.max(beat * 2, run.semis.length * noteDur) + beat * 2; // leave a gap to sing it back
    }
    return { events, length: t, noteDur, key: `riff-${run.id}-${root}-${speed}` };
  }, [run, root, speed]);

  return (
    <Screen edges={['bottom']}>
      <T tone="secondary">Listen, then sing it back in the gap. Master it at 50% before speeding up.</T>

      <Card style={{ marginTop: Spacing.three }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">{run.name}</T>
          <LevelBadge level={run.level} />
        </Row>
        <T variant="callout" tone="secondary" style={{ marginTop: 4 }}>
          {run.note}
        </T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.three }} contentContainerStyle={{ gap: 6 }}>
          {run.semis.map((s, i) => (
            <View key={i} style={{ alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: Radius.sm, backgroundColor: c.accentSoft, transform: [{ translateY: -s * 1.2 + 10 }] }}>
              <T variant="subheading" tone="primary">
                {run.degrees[i]}
              </T>
              <T variant="caption" tone="secondary">
                {midiToLabel(root + s, true)}
              </T>
            </View>
          ))}
        </ScrollView>
      </Card>

      <Button
        style={{ marginTop: Spacing.three }}
        title={track.playing ? 'Stop' : 'Listen & repeat'}
        icon={track.playing ? 'stop' : 'play'}
        variant={track.playing ? 'secondary' : 'gold'}
        onPress={() => (track.playing ? track.stop() : track.play(build.key, build.events, { length: build.length }))}
      />

      <SectionHeader title="Speed" />
      <Segmented options={SPEEDS} value={speed} onChange={(v) => { track.stop(); setSpeed(v); }} />

      <SectionHeader title="Key" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {NOTE_NAMES_FLAT.map((n, i) => (
          <Chip key={n} label={n} selected={keyPc === i} onPress={() => { track.stop(); setKeyPc(i); }} />
        ))}
      </ScrollView>

      <SectionHeader title="Run library" />
      <View style={{ gap: 8 }}>
        {RUNS.map((r) => (
          <Card key={r.id} onPress={() => { track.stop(); setRunId(r.id); }} style={{ paddingVertical: 12, borderColor: r.id === runId ? c.primary : c.border, borderWidth: r.id === runId ? 1.5 : 0.5 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <T variant="subheading">{r.name}</T>
                <T variant="caption" tone="secondary">
                  {r.degrees.join(' · ')}
                </T>
              </View>
              <LevelBadge level={r.level} />
            </Row>
          </Card>
        ))}
      </View>

      <SectionHeader title="The method" />
      <Bullet>Sing it at 50% on separate &quot;ha&quot; syllables, checking each note.</Bullet>
      <Bullet>Then connect it smoothly on &quot;ah&quot; or &quot;yeah&quot;.</Bullet>
      <Bullet>Move up a speed only when you get three clean reps in a row.</Bullet>
      <Bullet>Try it in three different keys before using it in a song.</Bullet>
    </Screen>
  );
}
