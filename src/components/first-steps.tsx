import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Ionicons, ProgressBar, Row, T, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { nextLesson } from '@/data/curriculum';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/state/app-store';

type Step = { key: string; title: string; hint: string; icon: IconName; done: boolean; go: () => void };

/**
 * "Start here" checklist for new singers: the first four actions that unlock the
 * most value. Hides itself once everything is done or the user dismisses it.
 */
export function FirstSteps() {
  const c = useTheme();
  const { state, dispatch } = useAppStore();
  const lesson = nextLesson(state.completedLessons, state.level);

  const steps: Step[] = [
    {
      key: 'voice',
      title: 'Find your voice type',
      hint: '2-minute range test · keys your warm-ups',
      icon: 'mic',
      done: !!state.voiceType,
      go: () => router.push('/tools/range-test'),
    },
    {
      key: 'warmup',
      title: 'Do your first warm-up',
      hint: 'Sing along with the piano for a few minutes',
      icon: 'flame',
      done: state.practiceLog.some((p) => p.minutes > 0),
      go: () => router.push({ pathname: '/tools/warmups', params: { routine: '1' } }),
    },
    {
      key: 'lesson',
      title: 'Finish your first lesson',
      hint: lesson ? `${lesson.title} · then a 3-question check` : 'Open the Learn tab',
      icon: 'school',
      done: state.completedLessons.length > 0,
      go: () => (lesson ? router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } }) : router.push('/learn')),
    },
    {
      key: 'ear',
      title: 'Train your ear',
      hint: 'Answer a few interval questions',
      icon: 'ear',
      done: state.earTraining.total > 0,
      go: () => router.push('/tools/ear-training'),
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (state.firstStepsDismissed || doneCount === steps.length) return null;
  const nextKey = steps.find((s) => !s.done)?.key;

  return (
    <Card style={{ marginBottom: Spacing.three }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <T variant="overline" tone="primary">
            Start here
          </T>
          <T variant="heading" style={{ marginTop: 2 }}>
            Your first steps
          </T>
        </View>
        <Pressable
          onPress={() => dispatch({ type: 'patch', patch: { firstStepsDismissed: true } })}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Hide the first steps checklist">
          <Ionicons name="close" size={20} color={c.textTertiary} />
        </Pressable>
      </Row>
      <Row gap={10} style={{ marginTop: Spacing.two }}>
        <View style={{ flex: 1 }}>
          <ProgressBar progress={doneCount / steps.length} />
        </View>
        <T variant="caption" tone="secondary" style={{ fontWeight: '700' }}>
          {doneCount}/{steps.length}
        </T>
      </Row>

      <View style={{ marginTop: Spacing.two }}>
        {steps.map((s, i) => {
          const isNext = s.key === nextKey;
          return (
            <Pressable
              key={s.key}
              onPress={s.go}
              disabled={s.done}
              accessibilityRole="button"
              accessibilityState={{ disabled: s.done }}
              style={({ pressed }) => [
                styles.row,
                i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
                { opacity: pressed ? 0.7 : 1 },
              ]}>
              <View style={[styles.check, { backgroundColor: s.done ? c.success : isNext ? c.primary : c.backgroundElement }]}>
                <Ionicons name={s.done ? 'checkmark' : s.icon} size={16} color={s.done || isNext ? c.onPrimary : c.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <T variant="subheading" style={s.done ? { textDecorationLine: 'line-through', color: c.textTertiary } : undefined}>
                  {s.title}
                </T>
                {!s.done ? (
                  <T variant="caption" tone="secondary">
                    {s.hint}
                  </T>
                ) : null}
              </View>
              {!s.done ? <Ionicons name="chevron-forward" size={18} color={isNext ? c.primary : c.textTertiary} /> : null}
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  check: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
