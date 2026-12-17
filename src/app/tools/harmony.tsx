import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { Button, Card, Chip, Row, Screen, SectionHeader, Segmented, T } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer, useTrackPlayer } from '@/hooks/use-track-player';
import { PARTS, PROGRESSIONS, voiceProgression, type Part } from '@/lib/harmony';
import { midiToLabel, NOTE_NAMES_FLAT } from '@/lib/music';
import type { SynthEvent } from '@/lib/synth';

type Focus = 'all' | Part | 'minus';

const PART_LABEL: Record<Part, string> = { soprano: 'Soprano', alto: 'Alto', tenor: 'Tenor' };

export default function HarmonyLab() {
  const c = useTheme();
  const [keyPc, setKeyPc] = useState(8); // A♭
  const [progId, setProgId] = useState<string>(PROGRESSIONS[0].id);
  const [focus, setFocus] = useState<Focus>('all');
  const [myPart, setMyPart] = useState<Part>('alto');
  const [bpm, setBpm] = useState(72);
  const track = useTrackPlayer();
  usePracticeTimer(track.playing);

  const prog = PROGRESSIONS.find((p) => p.id === progId)!;
  const voicings = useMemo(() => voiceProgression(60 + keyPc, prog.numbers), [keyPc, prog]);
  const chordLen = (60 / bpm) * 4; // one bar per chord

  const build = useMemo(() => {
    const events: SynthEvent[] = [];
    voicings.forEach((v, i) => {
      const t = i * chordLen;
      events.push({ time: t, midi: v.bass, duration: chordLen * 0.95, voice: 'piano', velocity: 0.5 });
      for (const p of PARTS) {
        const loud = focus === 'all' || focus === p || (focus === 'minus' && p !== myPart);
        const muted = focus === 'minus' && p === myPart;
        if (muted) continue;
        events.push({ time: t, midi: v[p], duration: chordLen * 0.95, voice: loud && focus !== 'all' && focus !== 'minus' ? 'piano' : 'pad', velocity: loud ? 0.75 : 0.18 });
        if (focus === p) {
          // re-strike the solo part on each beat so it's easy to follow
          for (let b = 1; b < 4; b++) events.push({ time: t + (b * chordLen) / 4, midi: v[p], duration: chordLen / 4, voice: 'piano', velocity: 0.55 });
        }
      }
    });
    return { events, length: chordLen * voicings.length, key: `har-${keyPc}-${progId}-${focus}-${myPart}-${bpm}` };
  }, [voicings, chordLen, focus, myPart, keyPc, progId, bpm]);

  const current = track.playing ? Math.floor(track.currentTime / chordLen) % voicings.length : -1;

  const restart = () => track.play(build.key, build.events, { length: build.length, loop: true });

  return (
    <Screen edges={['bottom']}>
      <T tone="secondary">Hear the gospel 3-part stack, solo your part, then mute it and sing it yourself.</T>

      {/* Part chart */}
      <Card style={{ marginTop: Spacing.three, paddingHorizontal: 12 }}>
        <Row gap={6} style={{ marginBottom: 6 }}>
          <View style={styles.rowLabel} />
          {voicings.map((v, i) => (
            <View key={i} style={[styles.cell, { backgroundColor: i === current ? c.primary : c.accentSoft }]}>
              <T variant="subheading" style={{ color: i === current ? c.onPrimary : c.primary }}>
                {v.label}
              </T>
              <T variant="caption" style={{ color: i === current ? c.onPrimary : c.textSecondary }}>
                {v.number}
              </T>
            </View>
          ))}
        </Row>
        {PARTS.map((p) => (
          <Row key={p} gap={6} style={{ marginTop: 6 }}>
            <View style={styles.rowLabel}>
              <T variant="caption" tone={p === myPart ? 'primary' : 'secondary'} style={{ fontWeight: '700' }}>
                {PART_LABEL[p].charAt(0)}
              </T>
            </View>
            {voicings.map((v, i) => (
              <View
                key={i}
                style={[
                  styles.cell,
                  {
                    backgroundColor: p === myPart ? (i === current ? c.primary + '55' : c.backgroundSelected) : c.backgroundElement,
                  },
                ]}>
                <T variant="mono" style={{ fontSize: 13 }}>
                  {midiToLabel(v[p], true)}
                </T>
              </View>
            ))}
          </Row>
        ))}
      </Card>

      <Button
        style={{ marginTop: Spacing.three }}
        title={track.playing ? 'Stop' : 'Play progression'}
        icon={track.playing ? 'stop' : 'play'}
        variant={track.playing ? 'secondary' : 'gold'}
        onPress={() => (track.playing ? track.stop() : restart())}
      />

      <SectionHeader title="My part" />
      <Segmented<Part>
        options={PARTS.map((p) => ({ label: PART_LABEL[p], value: p }))}
        value={myPart}
        onChange={(v) => {
          track.stop();
          setMyPart(v);
        }}
      />

      <SectionHeader title="Listen mode" />
      <Segmented<Focus>
        options={[
          { label: 'Full', value: 'all' },
          { label: 'Solo S', value: 'soprano' },
          { label: 'Solo A', value: 'alto' },
          { label: 'Solo T', value: 'tenor' },
          { label: 'Minus me', value: 'minus' },
        ]}
        value={focus}
        onChange={(v) => {
          track.stop();
          setFocus(v);
        }}
      />

      <SectionHeader title="Progression" />
      <View style={{ gap: 8 }}>
        {PROGRESSIONS.map((p) => (
          <Card
            key={p.id}
            onPress={() => {
              track.stop();
              setProgId(p.id);
            }}
            style={{ paddingVertical: 12, borderColor: p.id === progId ? c.primary : c.border, borderWidth: p.id === progId ? 1.5 : StyleSheet.hairlineWidth }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T variant="subheading">{p.name}</T>
              <T variant="caption" tone="secondary">
                {p.style}
              </T>
            </Row>
          </Card>
        ))}
      </View>

      <SectionHeader title="Key & tempo" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {NOTE_NAMES_FLAT.map((n, i) => (
          <Chip
            key={n}
            label={n}
            selected={keyPc === i}
            onPress={() => {
              track.stop();
              setKeyPc(i);
            }}
          />
        ))}
      </ScrollView>
      <Row gap={8} style={{ marginTop: 10 }}>
        {[60, 72, 90, 110].map((b) => (
          <Chip
            key={b}
            label={`${b} BPM`}
            selected={bpm === b}
            onPress={() => {
              track.stop();
              setBpm(b);
            }}
          />
        ))}
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  rowLabel: { width: 18, alignItems: 'center' },
  cell: { flex: 1, borderRadius: Radius.sm, alignItems: 'center', paddingVertical: 7 },
});
