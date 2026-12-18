import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, SlideInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Confetti } from '@/components/confetti';
import { Button, Ionicons, ProgressBar, Row, T, useHaptics } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { lessonById } from '@/data/curriculum';
import { QUIZZES, type QuizQuestion } from '@/data/quizzes';
import { useTheme } from '@/hooks/use-theme';
import { playOneShot } from '@/lib/audio-engine';
import { xpToday } from '@/lib/gamification';
import { noteEvents } from '@/lib/synth';
import { computeStreak, todayKey, useAppStore, XP } from '@/state/app-store';

type Item = { q: QuizQuestion; retry: boolean; idx: number };

const playAudio = (q: QuizQuestion) => {
  if (!q.audio) return;
  playOneShot(`quiz-${q.audio.notes.join('-')}-${!!q.audio.together}`, noteEvents(q.audio.notes, { duration: q.audio.notes.length > 3 && !q.audio.together ? 0.35 : 0.9, gap: 0.08, together: q.audio.together }));
};

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useTheme();
  const h = useHaptics();
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useAppStore();
  const lesson = lessonById(id);
  const questions = useMemo(() => QUIZZES[id] ?? [], [id]);

  const [queue, setQueue] = useState<Item[]>(() => questions.map((q, idx) => ({ q, retry: false, idx })));
  const [pos, setPos] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const firstTry = useRef<Set<number>>(new Set());
  const missed = useRef<Set<number>>(new Set());
  const [runXp, setRunXp] = useState(0);
  const [result, setResult] = useState<null | { xp: number; stars: number; accuracy: number; streak: number; streakUp: boolean; goalHit: boolean }>(null);

  const item = queue[pos];
  const currentQ = item?.q;
  useEffect(() => {
    if (!currentQ?.audio || result) return;
    const t = setTimeout(() => playAudio(currentQ), 300);
    return () => clearTimeout(t);
  }, [pos, currentQ, result]);

  const finish = () => {
    const total = questions.length;
    const correct = firstTry.current.size;
    const perfect = correct === total;
    const stars = perfect ? 3 : correct >= Math.ceil(total * 0.66) ? 2 : 1;
    const repeat = state.completedLessons.includes(id);
    let xp = XP.lessonBase + XP.perCorrect * correct + (perfect ? XP.perfectBonus : 0);
    if (repeat) xp = Math.ceil(xp / 2);
    const beforeToday = xpToday(state);
    const streakUp = !state.practiceDays.includes(todayKey());
    const streak = computeStreak([...state.practiceDays, todayKey()]);
    dispatch({ type: 'completeLesson', id, stars, xp });
    h.success();
    setResult({ xp, stars, accuracy: Math.round((correct / Math.max(1, total)) * 100), streak, streakUp, goalHit: beforeToday < state.dailyGoal && beforeToday + xp >= state.dailyGoal });
  };

  const check = () => {
    if (picked == null || !item) return;
    const ok = picked === item.q.answer;
    setChecked(true);
    if (ok) {
      h.success();
      if (!item.retry && !missed.current.has(item.idx)) {
        firstTry.current.add(item.idx);
        setRunXp((x) => x + XP.perCorrect);
      }
    } else {
      h.error();
      missed.current.add(item.idx);
      setQueue((qu) => [...qu, { ...item, retry: true }]); // Duolingo-style: try it again later
    }
  };

  const next = () => {
    setPicked(null);
    setChecked(false);
    if (pos + 1 >= queue.length) finish();
    else setPos(pos + 1);
  };

  if (!lesson || questions.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background, alignItems: 'center', justifyContent: 'center' }}>
        <T>No quiz for this lesson.</T>
        <Button title="Back" variant="ghost" onPress={() => router.back()} />
      </View>
    );
  }

  /* ----------------------------- Results ----------------------------- */
  if (result) {
    return (
      <View style={{ flex: 1, backgroundColor: c.background }}>
        <Confetti />
        <View style={[styles.wrap, { paddingTop: insets.top + Spacing.five, paddingBottom: insets.bottom + Spacing.four }]}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View entering={ZoomIn.duration(380).easing(Easing.out(Easing.cubic))}>
              <LinearGradient colors={c.gradient} style={styles.trophy}>
                <Ionicons name="trophy" size={64} color={c.onPrimary} />
              </LinearGradient>
            </Animated.View>
            <Animated.View entering={FadeInUp.delay(250)}>
              <T variant="display" style={{ textAlign: 'center', marginTop: Spacing.four }}>
                Lesson complete!
              </T>
              <T tone="secondary" style={{ textAlign: 'center', marginTop: 4 }}>
                {lesson.title}
              </T>
            </Animated.View>
            <Animated.View entering={FadeInUp.delay(450)}>
              <Row gap={6} style={{ marginTop: Spacing.three }}>
                {[1, 2, 3].map((s) => (
                  <Ionicons key={s} name={s <= result.stars ? 'star' : 'star-outline'} size={40} color={s <= result.stars ? c.primary : c.textTertiary} />
                ))}
              </Row>
            </Animated.View>
            <Animated.View entering={FadeInUp.delay(650)} style={{ alignSelf: 'stretch' }}>
              <Row gap={12} style={{ marginTop: Spacing.four }}>
                <StatTile label="Total XP" value={`+${result.xp}`} icon="flash" color={c.primary} />
                <StatTile label="Accuracy" value={`${result.accuracy}%`} icon="locate" color={c.success} />
                <StatTile label="Streak" value={`${result.streak}`} icon="flame" color="#F2711C" />
              </Row>
            </Animated.View>
            {result.streakUp || result.goalHit ? (
              <Animated.View entering={FadeInDown.delay(900)} style={[styles.banner, { backgroundColor: c.accentSoft }]}>
                <T variant="subheading" tone="primary" style={{ textAlign: 'center' }}>
                  {result.goalHit ? '🎯 Daily goal reached!' : `🔥 ${result.streak}-day streak! Keep it going tomorrow.`}
                </T>
              </Animated.View>
            ) : null}
          </View>
          <Button title="Continue" onPress={() => router.dismissTo('/learn')} />
        </View>
      </View>
    );
  }

  /* ----------------------------- Question ----------------------------- */
  const correct = checked && picked === item.q.answer;
  const progress = (pos + (checked ? 1 : 0)) / queue.length;

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <View style={[styles.wrap, { paddingTop: insets.top + Spacing.two }]}>
        <Row gap={14}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Quit quiz">
            <Ionicons name="close" size={28} color={c.textTertiary} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <ProgressBar progress={progress} height={14} />
          </View>
          <Row gap={4}>
            <Ionicons name="flash" size={18} color={c.primary} />
            <T variant="subheading" tone="primary">
              {runXp}
            </T>
          </Row>
        </Row>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: Spacing.five, paddingBottom: 200 }}>
          {item.retry ? (
            <Row gap={6} style={{ marginBottom: 8 }}>
              <Ionicons name="refresh" size={16} color={c.danger} />
              <T variant="overline" tone="danger">
                Previous mistake
              </T>
            </Row>
          ) : (
            <T variant="overline" tone="primary" style={{ marginBottom: 8 }}>
              {item.q.audio ? 'Listen' : 'Question'} {Math.min(pos + 1, questions.length)} of {questions.length}
            </T>
          )}
          <Animated.View key={pos} entering={FadeInUp}>
            <T variant="title">{item.q.q}</T>
            {item.q.audio ? (
              <Pressable onPress={() => playAudio(item.q)} style={({ pressed }) => [styles.speaker, { backgroundColor: c.primary, opacity: pressed ? 0.8 : 1 }]}>
                <Ionicons name="volume-high" size={40} color={c.onPrimary} />
              </Pressable>
            ) : null}
            <View style={{ gap: 12, marginTop: Spacing.four }}>
              {item.q.options.map((o, i) => {
                const sel = picked === i;
                const showRight = checked && i === item.q.answer;
                const showWrong = checked && sel && i !== item.q.answer;
                return (
                  <Pressable
                    key={o}
                    disabled={checked}
                    onPress={() => {
                      h.tap();
                      setPicked(i);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        borderColor: showRight ? c.success : showWrong ? c.danger : sel ? c.primary : c.border,
                        backgroundColor: showRight ? c.success + '1F' : showWrong ? c.danger + '1F' : sel ? c.accentSoft : c.surface,
                        borderBottomWidth: 4,
                        transform: [{ translateY: pressed ? 2 : 0 }],
                      },
                    ]}>
                    <T variant="subheading" style={{ color: showRight ? c.success : showWrong ? c.danger : sel ? c.primary : c.text }}>
                      {o}
                    </T>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        </ScrollView>
      </View>

      {/* Bottom bar / feedback sheet */}
      {checked ? (
        <Animated.View
          entering={SlideInDown.duration(260).easing(Easing.out(Easing.cubic))}
          style={[styles.sheet, { backgroundColor: c.background, borderTopWidth: 2, borderTopColor: correct ? c.success : c.danger, paddingBottom: insets.bottom + Spacing.three }]}>
          {/* Opaque sheet with a tint layer, so the options behind never show through. */}
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: (correct ? c.success : c.danger) + '1F' }]} />
          <Animated.View entering={FadeIn.duration(200).delay(120)} style={styles.sheetInner}>
            <Row gap={10}>
              <Ionicons name={correct ? 'checkmark-circle' : 'close-circle'} size={30} color={correct ? c.success : c.danger} />
              <T variant="heading" style={{ color: correct ? c.success : c.danger }}>
                {correct ? ['Nice!', 'Excellent!', 'You got it!', 'Amazing!'][pos % 4] : 'Not quite'}
              </T>
            </Row>
            {!correct ? (
              <T variant="callout" style={{ marginTop: 6 }}>
                Answer: <T variant="callout" style={{ fontWeight: '800' }}>{item.q.options[item.q.answer]}</T>
              </T>
            ) : null}
            <T variant="callout" tone="secondary" style={{ marginTop: 6 }}>
              {item.q.explain}
            </T>
            <Button style={{ marginTop: Spacing.three }} title="Continue" variant={correct ? 'gold' : 'danger'} onPress={next} />
          </Animated.View>
        </Animated.View>
      ) : (
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.three, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border, backgroundColor: c.background }]}>
          <View style={styles.sheetInner}>
            <Button title="Check" onPress={check} disabled={picked == null} />
          </View>
        </View>
      )}
    </View>
  );
}

function StatTile({ label, value, icon, color }: { label: string; value: string; icon: 'flash' | 'locate' | 'flame'; color: string }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, borderRadius: Radius.md, borderWidth: 2, borderColor: color, overflow: 'hidden' }}>
      <View style={{ backgroundColor: color, paddingVertical: 4, alignItems: 'center' }}>
        <T variant="overline" style={{ color: '#fff' }}>
          {label}
        </T>
      </View>
      <Row gap={4} style={{ justifyContent: 'center', paddingVertical: 12, backgroundColor: c.surface }}>
        <Ionicons name={icon} size={18} color={color} />
        <T variant="heading" style={{ color }}>
          {value}
        </T>
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: Spacing.four, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  option: { borderWidth: 2, borderRadius: Radius.md, paddingVertical: 16, paddingHorizontal: 18 },
  speaker: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.four, alignSelf: 'center' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: Spacing.three },
  sheetInner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: Spacing.four },
  trophy: { width: 140, height: 140, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  banner: { marginTop: Spacing.four, borderRadius: Radius.md, padding: Spacing.three, alignSelf: 'stretch' },
});
