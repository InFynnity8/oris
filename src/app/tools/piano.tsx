import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Keyboard } from '@/components/keyboard';
import { Button, Card, Chip, Row, Screen, SectionHeader, Segmented, T } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer, useTrackPlayer } from '@/hooks/use-track-player';
import { playOneShot } from '@/lib/audio-engine';
import { buildScale, midiToFreq, midiToLabel, NOTE_NAMES_FLAT, SCALES, SOLFEGE, type ScaleId } from '@/lib/music';
import { noteEvents, type SynthEvent } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

type Labels = 'numbers' | 'solfege' | 'none';

export default function PianoScreen() {
  const c = useTheme();
  const { state } = useAppStore();
  const [keyPc, setKeyPc] = useState(8); // A♭: a favourite gospel key
  const [scale, setScale] = useState<ScaleId>('major');
  const [labels, setLabels] = useState<Labels>('numbers');
  const [last, setLast] = useState<number | null>(null);
  const [active, setActive] = useState<Set<number>>(new Set());
  const drone = useTrackPlayer();
  usePracticeTimer(drone.playing || last != null);

  const steps = SCALES[scale].steps;
  const marks = new Map<number, string>();
  if (labels !== 'none') {
    for (let m = 36; m <= 84; m++) {
      const deg = (((m - keyPc) % 12) + 12) % 12;
      const idx = (steps as readonly number[]).indexOf(deg);
      if (idx >= 0) {
        const label = labels === 'solfege' && scale === 'major' ? SOLFEGE[idx] : String(idx + 1);
        marks.set(m, label);
      }
    }
  }

  const press = (m: number) => {
    setLast(m);
    setActive(new Set([m]));
    playOneShot(`key-${m}`, noteEvents([m], { duration: 1.2 }));
    setTimeout(() => setActive((s) => (s.has(m) && s.size === 1 ? new Set() : s)), 350);
  };

  const playScale = () => {
    const root = 48 + keyPc;
    const notes = buildScale(root, scale);
    const seq = [...notes, ...notes.slice(0, -1).reverse()];
    playOneShot(`scale-${root}-${scale}`, noteEvents(seq, { duration: 0.32, gap: 0.02 }));
  };

  const toggleDrone = () => {
    if (drone.playing) return drone.stop();
    const root = 36 + keyPc;
    const len = 8;
    const events: SynthEvent[] = [
      { time: 0, midi: root, duration: len, voice: 'pad', velocity: 0.7 },
      { time: 0, midi: root + 7, duration: len, voice: 'pad', velocity: 0.5 },
      { time: 0, midi: root + 12, duration: len, voice: 'pad', velocity: 0.45 },
    ];
    drone.play(`drone-${root}`, events, { length: len, loop: true });
  };

  return (
    <Screen
      edges={['bottom']}
      footer={
        <Row gap={10}>
          <Button style={{ flex: 1 }} size="md" variant="secondary" icon="musical-notes" title="Play scale" onPress={playScale} />
          <Button style={{ flex: 1 }} size="md" variant={drone.playing ? 'gold' : 'secondary'} icon={drone.playing ? 'stop' : 'infinite'} title={drone.playing ? 'Stop drone' : 'Drone'} onPress={toggleDrone} />
        </Row>
      }>
      <Card style={{ alignItems: 'center' }}>
        <T variant="overline" tone="tertiary">
          Last note
        </T>
        <T style={{ fontSize: 48, lineHeight: 56, fontWeight: '800', color: last != null ? c.primary : c.textTertiary }}>{last != null ? midiToLabel(last) : '—'}</T>
        <T variant="mono" tone="secondary">
          {last != null ? `${midiToFreq(last, state.settings.a4).toFixed(2)} Hz` : 'Tap a key'}
        </T>
      </Card>

      <View style={{ marginTop: Spacing.three, marginHorizontal: -20 }}>
        <Keyboard from={36} to={84} onPress={press} marks={marks} active={active} />
      </View>

      <SectionHeader title="Key" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {NOTE_NAMES_FLAT.map((n, i) => (
          <Chip key={n} label={n} selected={keyPc === i} onPress={() => { drone.stop(); setKeyPc(i); }} />
        ))}
      </ScrollView>

      <SectionHeader title="Scale" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {(Object.keys(SCALES) as ScaleId[]).map((s) => (
          <Chip key={s} label={SCALES[s].name} selected={scale === s} onPress={() => setScale(s)} />
        ))}
      </ScrollView>

      <SectionHeader title="Key labels" />
      <Segmented<Labels>
        options={[
          { label: 'Numbers', value: 'numbers' },
          { label: 'Solfège', value: 'solfege' },
          { label: 'Off', value: 'none' },
        ]}
        value={labels}
        onChange={setLabels}
      />

      <T variant="caption" tone="tertiary" style={{ marginTop: Spacing.four, textAlign: 'center' }}>
        Sing scales and runs over the drone to train your intonation against the key centre.
      </T>
    </Screen>
  );
}
