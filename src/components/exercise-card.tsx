import { router } from 'expo-router';
import { View } from 'react-native';

import { Card, IconButton, IconTile, Row, T } from '@/components/ui';
import { voiceTypeById } from '@/data/voice-types';
import { warmupById } from '@/data/warmups';
import { playOneShot } from '@/lib/audio-engine';
import { midiToLabel } from '@/lib/music';
import { warmupRep } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

/** Compact card that previews one repetition of a warm-up in the singer's key. */
export function ExerciseCard({ id }: { id: string }) {
  const { state } = useAppStore();
  const w = warmupById(id);
  if (!w) return null;
  const vt = voiceTypeById(state.voiceType);
  const root = (vt?.warmupStart ?? 55) + 2 - (w.lowerBy ?? 0);

  return (
    <Card>
      <Row gap={12}>
        <IconTile icon="musical-notes" size={40} />
        <View style={{ flex: 1 }}>
          <T variant="subheading">{w.name}</T>
          <T variant="caption" tone="secondary">
            On “{w.syllable}” · starts {midiToLabel(root)}
          </T>
        </View>
        <IconButton
          icon="play"
          filled
          size={40}
          accessibilityLabel={`Preview ${w.name}`}
          onPress={() => playOneShot(`prev-${id}-${root}`, warmupRep(root, w.pattern, w.noteDur))}
        />
        <IconButton icon="open-outline" size={40} accessibilityLabel="Open in warm-up player" onPress={() => router.push({ pathname: '/tools/warmups', params: { id } })} />
      </Row>
      <T variant="callout" tone="secondary" style={{ marginTop: 10 }}>
        {w.goal}
      </T>
    </Card>
  );
}
