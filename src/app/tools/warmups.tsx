import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { Bullet, Button, Card, Chip, IconButton, Ionicons, ProgressBar, Row, Screen, SectionHeader, Segmented, T, useHaptics } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { VOICE_TYPES, voiceTypeById, type VoiceTypeId } from '@/data/voice-types';
import { dailyRoutine, WARMUPS, warmupById, warmupRoots, type Warmup } from '@/data/warmups';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer, useTrackPlayer } from '@/hooks/use-track-player';
import { midiToLabel } from '@/lib/music';
import { buildWarmupTrack } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

const CATEGORIES = ['Breath', 'Resonance', 'Range', 'Agility', 'Riffs', 'Cool-down'] as const;

export default function WarmupsScreen() {
  const c = useTheme();
  const h = useHaptics();
  const params = useLocalSearchParams<{ id?: string; routine?: string }>();
  const { state } = useAppStore();
  const [voice, setVoice] = useState<VoiceTypeId>(state.voiceType ?? 'baritone');
  const [tempo, setTempo] = useState(1);
  const [routineOn, setRoutineOn] = useState(!!params.routine);
  const routine = useMemo(() => (routineOn ? dailyRoutine(state.level) : null), [routineOn, state.level]);
  const [routineIdx, setRoutineIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(params.id ?? routine?.[0] ?? null);
  const track = useTrackPlayer();
  usePracticeTimer(track.playing);

  const vt = voiceTypeById(voice)!;
  const w = selected ? warmupById(selected) : undefined;

  const plan = useMemo(() => {
    if (!w) return null;
    const roots = warmupRoots(w, vt);
    const built = buildWarmupTrack(roots, w.pattern, w.noteDur, tempo);
    return { roots, ...built, key: `wu-${w.id}-${voice}-${tempo}` };
  }, [w, vt, voice, tempo]);

  useEffect(() => {
    if (track.playing) activateKeepAwakeAsync('warmup').catch(() => {});
    else deactivateKeepAwake('warmup').catch(() => {});
  }, [track.playing]);

  // Auto-advance through the daily routine.
  useEffect(() => {
    if (!track.status.didJustFinish || !routine) return;
    h.success();
    if (routineIdx + 1 < routine.length) {
      const nextIdx = routineIdx + 1;
      // Responding to the native player's finish event, not derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRoutineIdx(nextIdx);
      setSelected(routine[nextIdx]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.status.didJustFinish]);

  // When the routine advances, start the next exercise automatically.
  useEffect(() => {
    if (routine && routineIdx > 0 && plan) {
      const t = setTimeout(() => track.play(plan.key, plan.events, { length: plan.length }), 1500);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routineIdx]);

  const t = track.currentTime;
  let rep = 0;
  if (plan) for (let i = 0; i < plan.repStarts.length; i++) if (t >= plan.repStarts[i]) rep = i;
  const noteDur = w ? w.noteDur / tempo : 0;
  const noteIdx = plan && w && track.playing ? Math.floor((t - plan.repStarts[rep] - 0.9) / noteDur) : -1;
  const root = plan?.roots[rep] ?? vt.warmupStart;
  const ascending = plan ? rep === 0 || plan.roots[rep] >= plan.roots[Math.max(0, rep - 1)] : true;

  const select = (id: string) => {
    track.stop();
    setSelected(id);
  };

  /* ---------------------------- picker view ---------------------------- */
  const voicePicker = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      {VOICE_TYPES.map((v) => (
        <Chip key={v.id} label={v.name.split(' ')[0]} selected={voice === v.id} onPress={() => { track.stop(); setVoice(v.id); }} />
      ))}
    </ScrollView>
  );

  if (!w || !plan) {
    return (
      <Screen edges={['bottom']}>
        <T variant="callout" tone="secondary">
          Keyed for
        </T>
        <View style={{ marginTop: 8 }}>{voicePicker}</View>
        <Button style={{ marginTop: Spacing.three }} title="Start today's routine" icon="flame" onPress={() => { setRoutineOn(true); setRoutineIdx(0); setSelected(dailyRoutine(state.level)[0]); }} />
        {CATEGORIES.map((cat) => {
          const items = WARMUPS.filter((x) => x.category === cat);
          if (!items.length) return null;
          return (
            <View key={cat}>
              <SectionHeader title={cat} />
              <View style={{ gap: 10 }}>
                {items.map((x) => (
                  <WarmupRow key={x.id} w={x} onPress={() => select(x.id)} />
                ))}
              </View>
            </View>
          );
        })}
      </Screen>
    );
  }

  /* ---------------------------- player view ---------------------------- */
  return (
    <Screen edges={['bottom']}>
      {routine ? (
        <View style={{ marginBottom: Spacing.three }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <T variant="overline" tone="primary">
              Daily routine
            </T>
            <T variant="caption" tone="secondary">
              {routineIdx + 1} of {routine.length}
            </T>
          </Row>
          <ProgressBar progress={(routineIdx + (track.playing ? t / plan.length : 0)) / routine.length} />
        </View>
      ) : null}

      {voicePicker}

      <Card style={{ marginTop: Spacing.three }}>
        <T variant="overline" tone="tertiary">
          {w.category} · on “{w.syllable}”
        </T>
        <T variant="title" style={{ marginTop: 4 }}>
          {w.name}
        </T>
        <T tone="secondary" style={{ marginTop: 4 }}>
          {w.goal}
        </T>
      </Card>

      {/* Now playing */}
      <Card style={{ marginTop: Spacing.three, alignItems: 'center' }}>
        <Row gap={8}>
          <Ionicons name={ascending ? 'trending-up' : 'trending-down'} size={18} color={c.primary} />
          <T variant="callout" tone="secondary">
            Rep {rep + 1} / {plan.roots.length} · Key of {midiToLabel(root)}
          </T>
        </Row>
        <Row gap={6} style={{ marginTop: Spacing.three, flexWrap: 'wrap', justifyContent: 'center' }}>
          {w.pattern.map((p, i) => {
            const on = i === noteIdx;
            return (
              <View
                key={i}
                style={{
                  paddingHorizontal: 9,
                  paddingVertical: 7,
                  borderRadius: Radius.sm,
                  backgroundColor: on ? c.primary : c.backgroundElement,
                  transform: [{ translateY: -p * 0.9 }],
                }}>
                <T variant="caption" style={{ fontWeight: '700', color: on ? c.onPrimary : c.text }}>
                  {midiToLabel(root + p)}
                </T>
              </View>
            );
          })}
        </Row>
        <View style={{ alignSelf: 'stretch', marginTop: Spacing.three }}>
          <ProgressBar progress={plan.length ? t / plan.length : 0} />
        </View>
        <Row gap={16} style={{ marginTop: Spacing.three }}>
          {routine ? (
            <IconButton icon="play-skip-back" accessibilityLabel="Previous exercise" onPress={() => { track.stop(); const i = Math.max(0, routineIdx - 1); setRoutineIdx(i); setSelected(routine[i]); }} />
          ) : (
            <IconButton icon="list" accessibilityLabel="All warm-ups" onPress={() => { track.stop(); setSelected(null); }} />
          )}
          <IconButton
            icon={track.playing ? 'pause' : 'play'}
            size={68}
            filled
            accessibilityLabel={track.playing ? 'Pause' : 'Play'}
            onPress={() => (track.playing ? track.player.pause() : track.play(plan.key, plan.events, { length: plan.length, from: t > 0 && t < plan.length - 0.5 ? t : 0 }))}
          />
          {routine ? (
            <IconButton
              icon="play-skip-forward"
              accessibilityLabel="Next exercise"
              onPress={() => { track.stop(); const i = Math.min(routine.length - 1, routineIdx + 1); setRoutineIdx(i); setSelected(routine[i]); }}
            />
          ) : (
            <IconButton icon="refresh" accessibilityLabel="Restart" onPress={() => track.play(plan.key, plan.events, { length: plan.length })} />
          )}
        </Row>
      </Card>

      <SectionHeader title="Tempo" />
      <Segmented
        options={[
          { label: 'Slow', value: 0.75 },
          { label: 'Normal', value: 1 },
          { label: 'Fast', value: 1.25 },
        ]}
        value={tempo}
        onChange={(v) => { track.stop(); setTempo(v); }}
      />

      <SectionHeader title="How to do it" />
      {w.howTo.map((s) => (
        <Bullet key={s}>{s}</Bullet>
      ))}
      <Card variant="soft" style={{ marginTop: Spacing.three }}>
        <T variant="callout">
          Keyed for {vt.name}: starts at {midiToLabel(plan.roots[0])}, peaks at {midiToLabel(Math.max(...plan.roots) + Math.max(...w.pattern))}. Skip the top reps if anything strains.
        </T>
      </Card>
    </Screen>
  );
}

function WarmupRow({ w, onPress }: { w: Warmup; onPress: () => void }) {
  const c = useTheme();
  return (
    <Card onPress={onPress}>
      <Row gap={12}>
        <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="play" size={18} color={c.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="subheading">{w.name}</T>
          <T variant="caption" tone="secondary" numberOfLines={1}>
            “{w.syllable}” · {w.level}
          </T>
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.textTertiary} />
      </Row>
    </Card>
  );
}
