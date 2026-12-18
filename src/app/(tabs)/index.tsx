import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { FirstSteps } from '@/components/first-steps';
import { TopStats } from '@/components/top-stats';
import { Card, GoldTile, IconTile, Ionicons, LevelBadge, ProgressBar, ProgressRing, Row, Screen, SectionHeader, T, type IconName } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { ALL_LESSONS, moduleById, nextLesson } from '@/data/curriculum';
import { TOOLS } from '@/data/tools';
import { voiceTypeById } from '@/data/voice-types';
import { dailyRoutine, warmupById } from '@/data/warmups';
import { useTheme } from '@/hooks/use-theme';
import { midiToLabel } from '@/lib/music';
import { rankFor, xpToday } from '@/lib/gamification';
import { dailyCount, todayKey, useAppStore } from '@/state/app-store';

const TIPS = [
  'Sip water through the day — hydration reaches your vocal folds hours later, not instantly.',
  'Slow first, fast last: every clean run started as a slow melody.',
  'If you can\'t hear yourself in the monitor, ask for more — don\'t oversing.',
  'Mark (sing lightly) in rehearsal run-throughs. Save full voice for the moment.',
  'Breathe low and silent. A gasp means a tight throat.',
  'Harmony tip: sopranos, altos and tenors often stack in 3rds — listen for your note in the chord.',
  'Clap on 2 and 4. That backbeat is the heartbeat of gospel.',
];

/** The first-run tour opens once per launch at most, even if Home re-mounts. */
let tourOpenedThisLaunch = false;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function HomeScreen() {
  const c = useTheme();
  const { state } = useAppStore();
  const rank = rankFor(state.xp);

  // New singers get the guided tour the first time they land on Home.
  useEffect(() => {
    if (state.tourSeen || tourOpenedThisLaunch) return;
    tourOpenedThisLaunch = true;
    const t = setTimeout(() => router.push('/tour'), 400);
    return () => clearTimeout(t);
  }, [state.tourSeen]);

  const quests: { title: string; icon: IconName; value: number; target: number }[] = [
    { title: `Earn ${state.dailyGoal} XP`, icon: 'flash', value: xpToday(state), target: state.dailyGoal },
    { title: 'Complete a lesson', icon: 'school', value: dailyCount(state, 'lessons'), target: 1 },
    { title: 'Get 5 ear-training answers right', icon: 'ear', value: dailyCount(state, 'ear'), target: 5 },
  ];
  const vt = voiceTypeById(state.voiceType);
  const next = nextLesson(state.completedLessons, state.level);
  const nextModule = next ? moduleById(next.moduleId) : undefined;
  const routine = dailyRoutine(state.level);
  const progress = state.completedLessons.length / ALL_LESSONS.length;
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const todayMinutes = state.practiceLog.find((p) => p.date === todayKey())?.minutes ?? 0;

  // Week strip: last 7 days
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { key: todayKey(d), label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), today: i === 6 };
  });
  const practiced = new Set(state.practiceDays);

  return (
    <Screen
      header={
        <>
          <TopStats />
          <Row style={{ marginTop: 4, justifyContent: 'space-between' }}>
            <T variant="callout" tone="secondary" style={{ flex: 1 }} numberOfLines={1}>
              {greeting()}
              {state.name ? `, ${state.name}` : ''}
            </T>
            <Pressable onPress={() => router.push('/tour')} hitSlop={10} accessibilityRole="button" accessibilityLabel="How Oris works">
              <Row gap={4}>
                <Ionicons name="help-circle-outline" size={17} color={c.primary} />
                <T variant="callout" tone="primary" style={{ fontWeight: '700' }}>
                  How Oris works
                </T>
              </Row>
            </Pressable>
          </Row>
        </>
      }>
      <View style={{ marginBottom: Spacing.three }}>
        <T variant="display">Let&apos;s sing.</T>
      </View>

      {/* Guided first steps for new singers (hides itself when done) */}
      <FirstSteps />

      {/* Hero: today's session */}
      <Pressable onPress={() => router.push({ pathname: '/tools/warmups', params: { routine: '1' } })} style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1 }]}>
        <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <T variant="overline" tone="onPrimary" style={{ opacity: 0.75 }}>
            Today&apos;s session
          </T>
          <T variant="title" tone="onPrimary" style={{ marginTop: 4 }}>
            {vt ? `${vt.name} warm-up` : 'Daily vocal warm-up'}
          </T>
          <T variant="callout" tone="onPrimary" style={{ opacity: 0.8, marginTop: 4 }}>
            {routine.length} exercises · ~{routine.length * 2} min · {routine.map((r) => warmupById(r)?.syllable.split(' ')[0]).slice(0, 3).join(', ')}…
          </T>
          <Row style={{ marginTop: Spacing.three, justifyContent: 'space-between' }}>
            <Row gap={8} style={[styles.playPill, { backgroundColor: c.onPrimary }]}>
              <Ionicons name="play" size={16} color={c.gradient[0]} />
              <T variant="callout" style={{ color: c.gradient[0], fontWeight: '700' }}>
                Start warm-up
              </T>
            </Row>
            <T variant="caption" tone="onPrimary" style={{ opacity: 0.8 }}>
              {todayMinutes > 0 ? `${todayMinutes} min today` : 'Not started today'}
            </T>
          </Row>
        </LinearGradient>
      </Pressable>

      {/* Week strip */}
      <Card style={{ marginTop: Spacing.three }}>
        <Row style={{ justifyContent: 'space-between' }}>
          {days.map((d) => {
            const done = practiced.has(d.key);
            return (
              <View key={d.key} style={{ alignItems: 'center', gap: 6 }}>
                <T variant="caption" tone={d.today ? 'primary' : 'tertiary'}>
                  {d.label}
                </T>
                <View
                  style={[
                    styles.dayDot,
                    { backgroundColor: done ? c.primary : c.backgroundElement, borderColor: d.today ? c.primary : 'transparent' },
                  ]}>
                  {done ? <Ionicons name="checkmark" size={15} color={c.onPrimary} /> : null}
                </View>
              </View>
            );
          })}
        </Row>
      </Card>

      {/* Daily quests */}
      <SectionHeader title="Daily quests" />
      <Card style={{ paddingVertical: 6 }}>
        {quests.map((q, i) => {
          const done = q.value >= q.target;
          return (
            <Row key={q.title} gap={12} style={{ paddingVertical: 12, borderBottomWidth: i === quests.length - 1 ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
              <View style={[styles.questIcon, { backgroundColor: done ? c.primary : c.accentSoft }]}>
                <Ionicons name={done ? 'checkmark' : q.icon} size={20} color={done ? c.onPrimary : c.primary} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T variant="subheading">{q.title}</T>
                  <T variant="caption" tone={done ? 'success' : 'secondary'} style={{ fontWeight: '700' }}>
                    {Math.min(q.value, q.target)}/{q.target}
                  </T>
                </Row>
                <ProgressBar progress={q.value / q.target} height={8} />
              </View>
            </Row>
          );
        })}
        <T variant="caption" tone="tertiary" style={{ textAlign: 'center', paddingVertical: 8 }}>
          {quests.every((q) => q.value >= q.target) ? '🏆 All quests complete. See you tomorrow!' : 'Quests reset at midnight'}
        </T>
      </Card>

      {/* Rank */}
      <Card onPress={() => router.push('/profile')} style={{ marginTop: Spacing.three }}>
        <Row gap={14}>
          <GoldTile icon={rank.icon as IconName} size={48} />
          <View style={{ flex: 1, gap: 6 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T variant="heading">{rank.title}</T>
              <T variant="caption" tone="secondary">
                {rank.next ? `${rank.toNext} XP to ${rank.next.title}` : 'Max rank'}
              </T>
            </Row>
            <ProgressBar progress={rank.progress} height={8} />
          </View>
        </Row>
      </Card>

      {/* Continue learning */}
      <SectionHeader title="Continue learning" action="All lessons" onAction={() => router.push('/learn')} />
      {next ? (
        <Card onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: next.id } })}>
          <Row gap={14}>
            <ProgressRing progress={progress} size={58}>
              <T variant="caption" style={{ fontWeight: '800' }}>
                {Math.round(progress * 100)}%
              </T>
            </ProgressRing>
            <View style={{ flex: 1, gap: 3 }}>
              <T variant="caption" tone="secondary">
                {nextModule?.title}
              </T>
              <T variant="heading">{next.title}</T>
              <Row gap={8}>
                <LevelBadge level={next.level} />
                <T variant="caption" tone="tertiary">
                  {next.minutes} min
                </T>
              </Row>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.textTertiary} />
          </Row>
        </Card>
      ) : (
        <Card variant="soft">
          <T variant="subheading">You&apos;ve completed every lesson 🎉</T>
          <T tone="secondary">Keep your skills sharp with the Studio tools.</T>
        </Card>
      )}

      {/* Voice card */}
      <SectionHeader title="Your voice" />
      <Card onPress={() => router.push('/tools/range-test')}>
        <Row gap={14}>
          <IconTile icon="mic" size={48} tint={vt?.color} />
          <View style={{ flex: 1 }}>
            {vt ? (
              <>
                <T variant="heading">{vt.name}</T>
                <T variant="callout" tone="secondary">
                  {state.range ? `Your range: ${midiToLabel(state.range.low)} – ${midiToLabel(state.range.high)}` : `Typical: ${midiToLabel(vt.low)} – ${midiToLabel(vt.high)}`}
                </T>
              </>
            ) : (
              <>
                <T variant="heading">Discover your voice type</T>
                <T variant="callout" tone="secondary">
                  Take the 2-minute range test
                </T>
              </>
            )}
          </View>
          <Ionicons name="chevron-forward" size={20} color={c.textTertiary} />
        </Row>
      </Card>

      {/* Quick tools */}
      <SectionHeader title="Studio" action="See all" onAction={() => router.push('/studio')} />
      <View style={styles.grid}>
        {TOOLS.slice(0, 4).map((t) => (
          <Card key={t.id} onPress={() => router.push(t.href)} style={styles.gridItem}>
            <IconTile icon={t.icon as IconName} />
            <T variant="subheading" style={{ marginTop: 10 }}>
              {t.title}
            </T>
            <T variant="caption" tone="secondary" numberOfLines={1}>
              {t.subtitle}
            </T>
          </Card>
        ))}
      </View>

      {/* Tip */}
      <Card variant="soft" style={{ marginTop: Spacing.four }}>
        <Row gap={10} align="flex-start">
          <Ionicons name="bulb" size={20} color={c.primary} />
          <View style={{ flex: 1 }}>
            <T variant="overline" tone="primary">
              Coach&apos;s tip
            </T>
            <T style={{ marginTop: 4 }}>{tip}</T>
          </View>
        </Row>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  questIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hero: { borderRadius: Radius.xl, padding: Spacing.four },
  playPill: { paddingHorizontal: 16, height: 40, borderRadius: Radius.pill },
  dayDot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridItem: { flexBasis: '47%', flexGrow: 1 },
});
