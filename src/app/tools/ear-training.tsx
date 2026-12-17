import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Ionicons, Row, Screen, SectionHeader, Segmented, T, useHaptics } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { usePracticeTimer } from '@/hooks/use-track-player';
import { playOneShot } from '@/lib/audio-engine';
import { buildChord, CHORD_QUALITIES, INTERVALS, midiToLabel, type ChordQuality } from '@/lib/music';
import { noteEvents, type SynthEvent } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

type Mode = 'interval' | 'chord' | 'pitch';
type Difficulty = 'easy' | 'medium' | 'hard';

const INTERVAL_SETS: Record<Difficulty, number[]> = {
  easy: [2, 4, 7, 12],
  medium: [2, 3, 4, 5, 7, 9, 12],
  hard: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
};
const CHORD_SETS: Record<Difficulty, ChordQuality[]> = {
  easy: ['major', 'minor'],
  medium: ['major', 'minor', 'diminished', 'augmented'],
  hard: ['major', 'minor', 'dom7', 'maj7', 'min7', 'sus4'],
};

type Question = { key: string; events: SynthEvent[]; answer: string; options: { id: string; label: string }[]; reveal: string };

const rand = <T,>(arr: readonly T[]) => arr[Math.floor(Math.random() * arr.length)];
const randRoot = () => 48 + Math.floor(Math.random() * 17); // C3..E4

function makeQuestion(mode: Mode, diff: Difficulty): Question {
  if (mode === 'interval') {
    const set = INTERVAL_SETS[diff];
    const semis = rand(set);
    const root = randRoot();
    const harmonic = diff === 'hard' && Math.random() < 0.3;
    const descending = diff !== 'easy' && !harmonic && Math.random() < 0.35;
    const notes = descending ? [root + semis, root] : [root, root + semis];
    return {
      key: `int-${notes.join('-')}-${harmonic}`,
      events: noteEvents(notes, { duration: 0.9, gap: 0.12, together: harmonic }),
      answer: String(semis),
      options: set.map((s) => ({ id: String(s), label: INTERVALS[s].name })),
      reveal: `${midiToLabel(notes[0])} → ${midiToLabel(notes[1])} (${harmonic ? 'harmonic' : descending ? 'descending' : 'ascending'})`,
    };
  }
  if (mode === 'chord') {
    const set = CHORD_SETS[diff];
    const q = rand(set);
    const root = randRoot();
    const chord = buildChord(root, q);
    const events: SynthEvent[] = [
      ...chord.map((m) => ({ time: 0, midi: m, duration: 1.6, voice: 'piano' as const, velocity: 0.55 })),
      ...(diff === 'easy' ? noteEvents(chord, { duration: 0.35, gap: 0.05 }).map((e) => ({ ...e, time: e.time + 1.9 })) : []),
    ];
    return {
      key: `ch-${root}-${q}-${diff}`,
      events,
      answer: q,
      options: set.map((s) => ({ id: s, label: CHORD_QUALITIES[s].name })),
      reveal: `${midiToLabel(root)}${CHORD_QUALITIES[q].symbol}`,
    };
  }
  // higher / lower / same
  const a = randRoot() + 5;
  const step = diff === 'easy' ? rand([3, 4, 5]) : diff === 'medium' ? rand([1, 2, 3]) : 1;
  const dir = rand(['higher', 'lower', 'same'] as const);
  const b = dir === 'same' ? a : dir === 'higher' ? a + step : a - step;
  return {
    key: `pl-${a}-${b}`,
    events: noteEvents([a, b], { duration: 0.8, gap: 0.25 }),
    answer: dir,
    options: [
      { id: 'lower', label: 'Lower' },
      { id: 'same', label: 'Same' },
      { id: 'higher', label: 'Higher' },
    ],
    reveal: `${midiToLabel(a)} → ${midiToLabel(b)}`,
  };
}

export default function EarTraining() {
  const c = useTheme();
  const h = useHaptics();
  const { state, dispatch } = useAppStore();
  const [mode, setMode] = useState<Mode>('interval');
  const [diff, setDiff] = useState<Difficulty>('easy');
  const [q, setQ] = useState<Question>(() => makeQuestion('interval', 'easy'));
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0, streak: 0 });
  const [started, setStarted] = useState(false);
  usePracticeTimer(started);

  const play = useCallback((question: Question) => playOneShot(question.key, question.events), []);

  const next = useCallback(
    (m = mode, d = diff) => {
      const nq = makeQuestion(m, d);
      setQ(nq);
      setPicked(null);
      setStarted(true);
      play(nq);
    },
    [mode, diff, play],
  );

  const reset = (m: Mode, d: Difficulty) => {
    setMode(m);
    setDiff(d);
    setScore({ right: 0, total: 0, streak: 0 });
    setStarted(false);
    setQ(makeQuestion(m, d));
    setPicked(null);
  };

  const answer = (id: string) => {
    if (picked) return;
    setPicked(id);
    const correct = id === q.answer;
    if (correct) h.success();
    else h.error();
    const streak = correct ? score.streak + 1 : 0;
    setScore((s) => ({ right: s.right + (correct ? 1 : 0), total: s.total + 1, streak }));
    dispatch({ type: 'earResult', correct, streak });
  };

  return (
    <Screen edges={['bottom']}>
      <Segmented<Mode>
        options={[
          { label: 'Intervals', value: 'interval' },
          { label: 'Chords', value: 'chord' },
          { label: 'Pitch', value: 'pitch' },
        ]}
        value={mode}
        onChange={(m) => reset(m, diff)}
      />
      <View style={{ marginTop: 10 }}>
        <Segmented<Difficulty>
          options={[
            { label: 'Easy', value: 'easy' },
            { label: 'Medium', value: 'medium' },
            { label: 'Hard', value: 'hard' },
          ]}
          value={diff}
          onChange={(d) => reset(mode, d)}
        />
      </View>

      <Card style={{ marginTop: Spacing.three }}>
        <Row style={{ justifyContent: 'space-around' }}>
          <View style={{ alignItems: 'center' }}>
            <T variant="title">{score.right}/{score.total}</T>
            <T variant="caption" tone="secondary">Score</T>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Row gap={4}>
              <Ionicons name="flame" size={20} color={c.primary} />
              <T variant="title">{score.streak}</T>
            </Row>
            <T variant="caption" tone="secondary">Streak</T>
          </View>
          <View style={{ alignItems: 'center' }}>
            <T variant="title">{state.earTraining.best}</T>
            <T variant="caption" tone="secondary">Best ever</T>
          </View>
        </Row>
      </Card>

      <Pressable onPress={() => (started ? play(q) : next())} style={({ pressed }) => [styles.listen, { backgroundColor: c.accentSoft, opacity: pressed ? 0.8 : 1 }]}>
        <View style={[styles.listenIcon, { backgroundColor: c.primary }]}>
          <Ionicons name={started ? 'repeat' : 'play'} size={34} color={c.onPrimary} />
        </View>
        <T variant="subheading" tone="primary" style={{ marginTop: 10 }}>
          {started ? 'Play again' : 'Start'}
        </T>
        <T variant="caption" tone="secondary">
          {mode === 'interval' ? 'What interval do you hear?' : mode === 'chord' ? 'What chord quality is this?' : 'Is the second note higher, lower or the same?'}
        </T>
      </Pressable>

      {started ? (
        <View style={styles.options}>
          {q.options.map((o) => {
            const isAnswer = picked && o.id === q.answer;
            const isWrong = picked === o.id && o.id !== q.answer;
            return (
              <Pressable
                key={o.id}
                onPress={() => answer(o.id)}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: isAnswer ? c.success : isWrong ? c.danger : c.surface,
                    borderColor: isAnswer ? c.success : isWrong ? c.danger : c.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}>
                <T variant="subheading" style={{ color: isAnswer || isWrong ? '#fff' : c.text, textAlign: 'center' }}>
                  {o.label}
                </T>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {picked ? (
        <>
          <T variant="callout" tone={picked === q.answer ? 'success' : 'danger'} style={{ textAlign: 'center', marginTop: Spacing.three }}>
            {picked === q.answer ? 'Correct! ' : 'Not quite. '}
            {q.reveal}
          </T>
          <Button style={{ marginTop: Spacing.three }} title="Next question" icon="arrow-forward" onPress={() => next()} />
        </>
      ) : null}

      <SectionHeader title="Tip" />
      <T tone="secondary">
        {mode === 'interval'
          ? 'Link intervals to songs: a perfect 4th opens "Amazing Grace", a perfect 5th opens "Twinkle Twinkle". Sing the interval back before you answer.'
          : mode === 'chord'
            ? 'Major sounds bright, minor sounds sad, diminished sounds tense, augmented sounds unresolved. Minor 7 is the smooth, soulful gospel chord.'
            : 'Hum both notes. Feeling whether your voice moved up or down is often easier than hearing it.'}
      </T>
    </Screen>
  );
}

const styles = StyleSheet.create({
  listen: { marginTop: Spacing.three, borderRadius: Radius.xl, alignItems: 'center', paddingVertical: Spacing.four },
  listenIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: Spacing.three },
  option: { flexBasis: '47%', flexGrow: 1, minHeight: 54, borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
});
