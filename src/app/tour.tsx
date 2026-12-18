import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, GoldTile, IconTile, Ionicons, ProgressBar, ProgressRing, Row, T, useHaptics, type IconName } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { TOOLS } from '@/data/tools';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/state/app-store';

/* ------------------------------------------------------------------ */
/* Mock visuals: small, static replicas of the real UI on each slide   */
/* ------------------------------------------------------------------ */

function Pill({ children }: { children: ReactNode }) {
  const c = useTheme();
  return <Row gap={6} style={[styles.pill, { backgroundColor: c.surface, borderColor: c.border }]}>{children}</Row>;
}

function Callout({ icon, color, label }: { icon: IconName; color: string; label: string }) {
  return (
    <Row gap={10}>
      <Ionicons name={icon} size={18} color={color} />
      <T variant="callout" tone="secondary" style={{ flex: 1 }}>
        {label}
      </T>
    </Row>
  );
}

function ScoreboardVisual() {
  const c = useTheme();
  return (
    <View style={{ gap: Spacing.three, width: '100%' }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pill>
          <Ionicons name="flame" size={20} color="#F2711C" />
          <T variant="subheading" style={{ color: '#F2711C' }}>
            3
          </T>
        </Pill>
        <Pill>
          <ProgressRing progress={0.6} size={28} stroke={4}>
            <Ionicons name="flash" size={11} color={c.primary} />
          </ProgressRing>
          <T variant="callout" style={{ fontWeight: '700' }}>
            30/50 XP
          </T>
        </Pill>
        <Pill>
          <Ionicons name="musical-note" size={17} color={c.primary} />
          <T variant="callout" tone="primary" style={{ fontWeight: '800' }}>
            240
          </T>
        </Pill>
      </Row>
      <View style={{ gap: 8, marginTop: 4 }}>
        <Callout icon="flame" color="#F2711C" label="Streak: days in a row you've practised" />
        <Callout icon="flash" color={c.primary} label="Ring: today's XP toward your daily goal" />
        <Callout icon="musical-note" color={c.primary} label="Total XP: it raises your rank" />
      </View>
    </View>
  );
}

function SessionVisual() {
  const c = useTheme();
  return (
    <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mockHero}>
      <T variant="overline" tone="onPrimary" style={{ opacity: 0.75 }}>
        Today&apos;s session
      </T>
      <T variant="heading" tone="onPrimary" style={{ marginTop: 2 }}>
        Daily vocal warm-up
      </T>
      <T variant="caption" tone="onPrimary" style={{ opacity: 0.8, marginTop: 2 }}>
        5 exercises · ~10 min · lip trills, hums, sirens…
      </T>
      <Row gap={6} style={[styles.mockPlay, { backgroundColor: c.onPrimary }]}>
        <Ionicons name="play" size={14} color={c.gradient[0]} />
        <T variant="caption" style={{ color: c.gradient[0], fontWeight: '700' }}>
          Start warm-up
        </T>
      </Row>
    </LinearGradient>
  );
}

function PathVisual() {
  const c = useTheme();
  const node = (kind: 'done' | 'current' | 'locked', dx: number) => {
    const bg = kind === 'locked' ? c.backgroundElement : c.primary;
    const icon: IconName = kind === 'done' ? 'checkmark' : kind === 'current' ? 'star' : 'lock-closed';
    return (
      <View style={{ alignItems: 'center', transform: [{ translateX: dx }] }}>
        {kind === 'current' ? (
          <View style={[styles.startTag, { borderColor: c.border, backgroundColor: c.surface }]}>
            <T variant="overline" tone="primary">
              Start
            </T>
          </View>
        ) : null}
        <View style={[styles.node, { backgroundColor: bg, borderColor: kind === 'current' ? c.primary + '55' : 'transparent' }]}>
          <Ionicons name={icon} size={24} color={kind === 'locked' ? c.textTertiary : c.onPrimary} />
        </View>
      </View>
    );
  };
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      {node('done', -40)}
      {node('current', 10)}
      {node('locked', 50)}
    </View>
  );
}

function RangeVisual() {
  const c = useTheme();
  const types = ['Bass', 'Baritone', 'Tenor', 'Alto', 'Mezzo', 'Soprano'];
  return (
    <View style={{ width: '100%', gap: Spacing.three }}>
      <Row gap={12} style={{ justifyContent: 'center' }}>
        <GoldTile icon="mic" size={56} />
        <View>
          <T variant="overline" tone="tertiary">
            Your range
          </T>
          <T variant="title" tone="primary">
            A2 – E4
          </T>
        </View>
      </Row>
      <Row gap={6} style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
        {types.map((t) => (
          <View key={t} style={[styles.typeChip, { backgroundColor: t === 'Baritone' ? c.primary : c.backgroundElement }]}>
            <T variant="caption" style={{ fontWeight: '700', color: t === 'Baritone' ? c.onPrimary : c.textSecondary }}>
              {t}
            </T>
          </View>
        ))}
      </Row>
    </View>
  );
}

function StudioVisual() {
  return (
    <View style={styles.toolGrid}>
      {TOOLS.map((tool) => (
        <View key={tool.id} style={styles.toolCell}>
          <IconTile icon={tool.icon as IconName} size={46} />
          <T variant="caption" style={{ fontWeight: '700', textAlign: 'center', marginTop: 6 }} numberOfLines={1}>
            {tool.title}
          </T>
        </View>
      ))}
    </View>
  );
}

function QuestsVisual() {
  const c = useTheme();
  const rows: { icon: IconName; title: string; p: number }[] = [
    { icon: 'flash', title: 'Earn 50 XP', p: 0.6 },
    { icon: 'school', title: 'Complete a lesson', p: 1 },
    { icon: 'ear', title: 'Get 5 ear-training answers right', p: 0.4 },
  ];
  return (
    <View style={[styles.mockCard, { backgroundColor: c.surface, borderColor: c.border }]}>
      {rows.map((r) => (
        <Row key={r.title} gap={12} style={{ paddingVertical: 8 }}>
          <IconTile icon={r.icon} size={36} />
          <View style={{ flex: 1, gap: 6 }}>
            <T variant="callout" style={{ fontWeight: '600' }}>
              {r.title}
            </T>
            <ProgressBar progress={r.p} />
          </View>
          {r.p >= 1 ? <Ionicons name="checkmark-circle" size={20} color={c.success} /> : null}
        </Row>
      ))}
      <Row gap={8} style={{ marginTop: 8, justifyContent: 'center' }}>
        <Ionicons name="trophy" size={18} color={c.primary} />
        <T variant="caption" tone="secondary">
          16 achievements · 7 ranks to climb
        </T>
      </Row>
    </View>
  );
}

function HabitVisual() {
  const c = useTheme();
  return (
    <View style={[styles.mockCard, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Row gap={12}>
        <GoldTile icon="notifications" size={40} />
        <View style={{ flex: 1 }}>
          <T variant="callout" style={{ fontWeight: '700' }}>
            Time to sing 🎶
          </T>
          <T variant="caption" tone="secondary">
            10 minutes of warm-ups keeps your streak alive.
          </T>
        </View>
      </Row>
      <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.border, marginVertical: Spacing.three }} />
      <Row style={{ justifyContent: 'space-around' }}>
        {(
          [
            ['alarm-outline', 'Reminder time'],
            ['contrast-outline', 'Light / dark'],
            ['options-outline', 'Daily goal'],
          ] as const
        ).map(([icon, label]) => (
          <View key={label} style={{ alignItems: 'center', gap: 4 }}>
            <Ionicons name={icon} size={22} color={c.primary} />
            <T variant="caption" tone="secondary">
              {label}
            </T>
          </View>
        ))}
      </Row>
    </View>
  );
}

function StartVisual() {
  const c = useTheme();
  const steps = ['Find your voice type', "Do today's warm-up", 'Finish your first lesson', 'Train your ear'];
  return (
    <View style={{ width: '100%', gap: 10 }}>
      {steps.map((s, i) => (
        <Row key={s} gap={12} style={[styles.mockCard, { backgroundColor: c.surface, borderColor: c.border, paddingVertical: 14 }]}>
          <View style={[styles.stepNum, { backgroundColor: c.primary }]}>
            <T variant="subheading" style={{ color: c.onPrimary }}>
              {i + 1}
            </T>
          </View>
          <T variant="subheading" style={{ flex: 1 }}>
            {s}
          </T>
        </Row>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Slides                                                              */
/* ------------------------------------------------------------------ */

type Slide = { key: string; title: string; body: string; where?: string; whereIcon?: IconName; visual: ReactNode };

const SLIDES: Slide[] = [
  {
    key: 'welcome',
    title: 'Welcome to Oris',
    body: 'Your pocket gospel vocal coach. Oris takes you from your first breath to leading the vamp with short lessons, live practice tools and a daily routine. Here is a one-minute tour.',
    visual: <GoldTile icon="mic" size={112} />,
  },
  {
    key: 'scoreboard',
    title: 'Your daily scoreboard',
    body: 'Everything you do earns XP. Practise a little every day to grow your streak, fill today\'s ring and climb from Choir Rookie to Gospel Legend. Tap the bar anytime to see your progress.',
    where: 'Top of every tab',
    whereIcon: 'arrow-up-circle-outline',
    visual: <ScoreboardVisual />,
  },
  {
    key: 'session',
    title: 'Start each day with a warm-up',
    body: 'The gold card on Home is a 10-minute routine picked for your level. The piano plays each pattern and moves it up and down; just sing along and stop if anything strains.',
    where: 'Home',
    whereIcon: 'home-outline',
    visual: <SessionVisual />,
  },
  {
    key: 'path',
    title: 'Follow the learning path',
    body: '45 bite-size lessons in 11 units: breath, voice types, theory, ear, rhythm, riffs and runs, ad-libs, harmony and stage craft. Tap the glowing node, read the lesson, then pass a 3-question check to earn stars and unlock the next one.',
    where: 'Learn tab',
    whereIcon: 'book-outline',
    visual: <PathVisual />,
  },
  {
    key: 'range',
    title: 'Find your voice type',
    body: 'The 2-minute range test listens for your lowest and highest notes and tells you whether you sing soprano, mezzo, alto, tenor, baritone or bass. Your warm-ups are then keyed to your range.',
    where: 'Home → Your voice, or Studio',
    whereIcon: 'mic-outline',
    visual: <RangeVisual />,
  },
  {
    key: 'studio',
    title: 'Pro tools in the Studio',
    body: 'See your pitch live on the tuner, keep time with the metronome, sing over a piano drone, learn your harmony part, build riffs slow-to-fast and sharpen your ear.',
    where: 'Studio tab',
    whereIcon: 'mic-outline',
    visual: <StudioVisual />,
  },
  {
    key: 'quests',
    title: 'Quests and achievements',
    body: 'Three daily quests reset at midnight. Finishing lessons, tools and quests keeps your streak alive and unlocks achievements along the way.',
    where: 'Home and Profile',
    whereIcon: 'trophy-outline',
    visual: <QuestsVisual />,
  },
  {
    key: 'habit',
    title: 'Make it a habit',
    body: 'Oris sends a gentle evening reminder with a coaching tip. Change the reminder time, daily goal, light or dark theme, haptics and tuner calibration in Profile.',
    where: 'Profile tab',
    whereIcon: 'person-circle-outline',
    visual: <HabitVisual />,
  },
  {
    key: 'start',
    title: 'Where to start',
    body: 'Do these four things first. They stay on your Home screen as a checklist until they are done, so you always know what to do next.',
    visual: <StartVisual />,
  },
];

/* ------------------------------------------------------------------ */
/* Screen                                                              */
/* ------------------------------------------------------------------ */

export default function TourScreen() {
  const c = useTheme();
  const h = useHaptics();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { dispatch } = useAppStore();
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  const goTo = (i: number) => {
    h.tap();
    pager.current?.scrollTo({ x: i * width, animated: true });
    setIndex(i);
  };
  const close = (then?: () => void) => {
    dispatch({ type: 'patch', patch: { tourSeen: true } });
    if (router.canGoBack()) router.back();
    else router.replace('/');
    if (then) setTimeout(then, 250);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background, paddingTop: insets.top }}>
      <Row style={styles.topBar}>
        <T variant="overline" tone="tertiary">
          {index + 1} of {SLIDES.length}
        </T>
        {/* Kept in the layout on the last slide (just hidden) so the header never shifts. */}
        <Pressable
          onPress={() => close()}
          disabled={last}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Skip the tour"
          style={{ opacity: last ? 0 : 1 }}>
          <T variant="callout" tone="primary" style={{ fontWeight: '700' }}>
            Skip
          </T>
        </Pressable>
      </Row>

      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}>
        {SLIDES.map((s, i) => (
          <ScrollView key={s.key} style={{ width }} contentContainerStyle={styles.slide} showsVerticalScrollIndicator={false}>
            <View style={styles.inner}>
              <View style={[styles.stage, { backgroundColor: c.surfaceAlt + '80', borderColor: c.border }]}>
                {i === index ? (
                  <Animated.View entering={FadeIn.duration(350)} style={styles.stageContent}>
                    {s.visual}
                  </Animated.View>
                ) : (
                  <View style={styles.stageContent}>{s.visual}</View>
                )}
              </View>
              <Animated.View key={i === index ? 'on' : 'off'} entering={i === index ? FadeInDown.duration(350) : undefined}>
                {s.where ? (
                  <Row gap={6} style={[styles.where, { backgroundColor: c.primary + '22' }]}>
                    <Ionicons name={s.whereIcon ?? 'location-outline'} size={14} color={c.primary} />
                    <T variant="caption" tone="primary" style={{ fontWeight: '700' }}>
                      {s.where}
                    </T>
                  </Row>
                ) : null}
                <T variant="title" style={{ marginTop: Spacing.two }}>
                  {s.title}
                </T>
                <T tone="secondary" style={{ marginTop: Spacing.two }}>
                  {s.body}
                </T>
              </Animated.View>
            </View>
          </ScrollView>
        ))}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.three }]}>
        <View style={styles.inner}>
          <Row gap={6} style={{ justifyContent: 'center', marginBottom: Spacing.three }}>
            {SLIDES.map((s, i) => (
              <Pressable key={s.key} onPress={() => goTo(i)} hitSlop={6} accessibilityLabel={`Go to step ${i + 1}`}>
                <View style={[styles.dot, { width: i === index ? 22 : 8, backgroundColor: i === index ? c.primary : c.border }]} />
              </Pressable>
            ))}
          </Row>
          {last ? (
            <View style={{ gap: 10 }}>
              <Button title="Find my voice type" icon="mic" onPress={() => close(() => router.push('/tools/range-test'))} />
              <Button title="Explore on my own" variant="ghost" onPress={() => close()} />
            </View>
          ) : (
            <Row gap={10}>
              {index > 0 ? <Button style={{ flex: 1 }} title="Back" variant="secondary" onPress={() => goTo(index - 1)} /> : null}
              <Button style={{ flex: 2 }} title={index === 0 ? 'Show me around' : 'Next'} icon="arrow-forward" onPress={() => goTo(index + 1)} />
            </Row>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { justifyContent: 'space-between', paddingHorizontal: Spacing.four, paddingVertical: Spacing.two },
  slide: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two, paddingBottom: Spacing.four },
  inner: { width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  stage: { minHeight: 280, borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.four, marginBottom: Spacing.four, justifyContent: 'center' },
  stageContent: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  where: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: Radius.pill },
  footer: { paddingHorizontal: Spacing.four, paddingTop: Spacing.two },
  dot: { height: 8, borderRadius: 4 },
  pill: { borderRadius: Radius.pill, paddingHorizontal: 12, height: 38, borderWidth: 1 },
  mockHero: { width: '100%', borderRadius: Radius.lg, padding: Spacing.three },
  mockPlay: { alignSelf: 'flex-start', marginTop: Spacing.three, paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill },
  mockCard: { width: '100%', borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth, padding: Spacing.three },
  node: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', borderWidth: 4 },
  startTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.sm, borderWidth: 2, marginBottom: 6 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill },
  toolGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: Spacing.three },
  toolCell: { width: '25%', alignItems: 'center', paddingHorizontal: 2 },
  stepNum: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
