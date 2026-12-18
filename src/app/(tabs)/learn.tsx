import { BlurTargetView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopStats } from '@/components/top-stats';
import { Button, Card, Glass, Ionicons, Row, T, useHaptics, type IconName } from '@/components/ui';
import { LevelColors, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { MODULES, type Lesson, type Module } from '@/data/curriculum';
import { QUIZZES } from '@/data/quizzes';
import { useTheme } from '@/hooks/use-theme';
import { lessonNodeState, unitUnlocked, type NodeState } from '@/lib/gamification';
import { useAppStore, XP } from '@/state/app-store';

/** Zig-zag offsets for the winding path (in px from centre). */
const OFFSETS = [0, 48, 76, 48, 0, -48, -76, -48];
const NODE = 74;

function lessonIcon(l: Lesson): IconName {
  if (l.exercises?.length) return 'musical-notes';
  if (l.tool?.id === 'ear') return 'ear';
  if (l.tool?.id === 'metronome') return 'timer';
  if (l.songs?.length) return 'headset';
  return 'star';
}

function Bouncer({ children }: { children: React.ReactNode }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withRepeat(withSequence(withTiming(-7, { duration: 550 }), withTiming(0, { duration: 550 })), -1, true);
  }, [y]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function PathNode({ state, icon, stars, onPress, unitColor }: { state: NodeState; icon: IconName; stars: number; onPress: () => void; unitColor: string }) {
  const c = useTheme();
  const locked = state === 'locked';
  const top = locked ? c.backgroundSelected : state === 'done' ? c.gradient[1] : unitColor;
  const base = locked ? c.border : state === 'done' ? c.gradient[2] : c.primaryStrong;
  return (
    <View style={{ alignItems: 'center' }}>
      {state === 'current' ? (
        <Bouncer>
          <View style={[styles.bubble, { backgroundColor: c.surface, borderColor: c.border }]}>
            <T variant="overline" tone="primary">
              Start
            </T>
          </View>
          <View style={[styles.bubbleTail, { borderTopColor: c.surface }]} />
        </Bouncer>
      ) : null}
      <Pressable onPress={onPress} accessibilityRole="button" style={{ width: NODE + 20, height: NODE + 20, alignItems: 'center', justifyContent: 'center' }}>
        {({ pressed }) => (
          <>
            {state === 'current' ? <View style={[styles.ring, { borderColor: c.backgroundSelected }]} /> : null}
            <View style={[styles.nodeBase, { backgroundColor: base }]} />
            <View style={[styles.nodeTop, { backgroundColor: top, transform: [{ translateY: pressed ? 5 : 0 }] }]}>
              <Ionicons name={locked ? 'lock-closed' : state === 'done' ? 'checkmark' : icon} size={34} color={locked ? c.textTertiary : c.onPrimary} />
            </View>
          </>
        )}
      </Pressable>
      {state === 'done' ? (
        <Row gap={1} style={{ marginTop: -4 }}>
          {[1, 2, 3].map((s) => (
            <Ionicons key={s} name="star" size={13} color={s <= stars ? c.primary : c.backgroundSelected} />
          ))}
        </Row>
      ) : null}
    </View>
  );
}

function UnitBanner({ mod, index, unlocked, done, total }: { mod: Module; index: number; unlocked: boolean; done: number; total: number }) {
  const c = useTheme();
  const colors = unlocked ? c.gradient : ([c.backgroundSelected, c.backgroundElement, c.backgroundElement] as const);
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
      <Row style={{ justifyContent: 'space-between' }} align="flex-start">
        <View style={{ flex: 1 }}>
          <T variant="overline" style={{ color: unlocked ? c.onPrimary : c.textTertiary, opacity: 0.8 }}>
            Unit {index + 1} · {mod.level}
          </T>
          <T variant="heading" style={{ color: unlocked ? c.onPrimary : c.textSecondary, marginTop: 2 }}>
            {mod.title}
          </T>
          <T variant="caption" style={{ color: unlocked ? c.onPrimary : c.textTertiary, opacity: 0.85, marginTop: 2 }}>
            {mod.subtitle}
          </T>
        </View>
        <Pressable
          onPress={() => router.push({ pathname: '/module/[id]', params: { id: mod.id } })}
          style={[styles.guide, { borderColor: unlocked ? c.onPrimary + '55' : c.border }]}
          accessibilityLabel="Unit guidebook">
          <Ionicons name="book" size={20} color={unlocked ? c.onPrimary : c.textTertiary} />
        </Pressable>
      </Row>
      <T variant="caption" style={{ color: unlocked ? c.onPrimary : c.textTertiary, marginTop: 8, fontWeight: '700' }}>
        {unlocked ? `${done}/${total} lessons` : 'Locked: finish the previous unit'}
      </T>
    </LinearGradient>
  );
}

export default function LearnScreen() {
  const c = useTheme();
  const h = useHaptics();
  const insets = useSafeAreaInsets();
  const { state } = useAppStore();
  const [selected, setSelected] = useState<string | null>(null);
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const [headerH, setHeaderH] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const unitY = useRef<Record<string, number>>({});
  const pathY = useRef<Record<string, number>>({});
  const current = useRef<{ unit: string; y: number } | null>(null);
  const autoScrolled = useRef(false);
  const jump = (animated = true) => {
    const cur = current.current;
    if (!cur) return;
    const y = (unitY.current[cur.unit] ?? 0) + (pathY.current[cur.unit] ?? 0) + cur.y;
    scroller.current?.scrollTo({ y: Math.max(0, y - 220), animated });
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.background }}>
      <BlurTargetView ref={blurTarget} style={{ flex: 1, backgroundColor: c.background }}>
      <ScrollView
        ref={scroller}
        contentContainerStyle={{ paddingTop: headerH, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => {
          const s = e.nativeEvent.contentOffset.y > 4;
          if (s !== scrolled) setScrolled(s);
        }}>
        <View style={{ width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingHorizontal: 16 }}>
          {MODULES.map((mod, mi) => {
            const unlocked = unitUnlocked(state, mod);
            const done = mod.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
            const complete = done === mod.lessons.length;
            return (
              <View key={mod.id} style={{ marginTop: Spacing.four }} onLayout={(e) => (unitY.current[mod.id] = e.nativeEvent.layout.y)}>
                <UnitBanner mod={mod} index={mi} unlocked={unlocked} done={done} total={mod.lessons.length} />
                <View style={{ paddingVertical: Spacing.three, alignItems: 'center' }} onLayout={(e) => (pathY.current[mod.id] = e.nativeEvent.layout.y)}>
                  {mod.lessons.map((l, li) => {
                    const ns = lessonNodeState(state, mod, li);
                    const offset = OFFSETS[(li + mi * 3) % OFFSETS.length];
                    const isSel = selected === l.id;
                    return (
                      <View
                        key={l.id}
                        style={{ transform: [{ translateX: offset }], alignItems: 'center', zIndex: isSel ? 10 : 1, marginVertical: 4 }}
                        onLayout={(e) => {
                          if (ns !== 'current' || (current.current && current.current.unit !== mod.id && MODULES.findIndex((m) => m.id === current.current!.unit) < mi)) return;
                          current.current = { unit: mod.id, y: e.nativeEvent.layout.y };
                          if (!autoScrolled.current) {
                            autoScrolled.current = true;
                            setTimeout(() => jump(false), 50);
                          }
                        }}>
                        <PathNode
                          state={ns}
                          icon={lessonIcon(l)}
                          stars={state.lessonStars[l.id] ?? 1}
                          unitColor={c.primary}
                          onPress={() => {
                            h.tap();
                            setSelected(isSel ? null : l.id);
                          }}
                        />
                        {isSel ? (
                          <Animated.View entering={ZoomIn.duration(160)} style={[styles.pop, { backgroundColor: ns === 'locked' ? c.surfaceAlt : c.primary, transform: [{ translateX: -offset * 0.6 }] }]}>
                            <T variant="subheading" style={{ color: ns === 'locked' ? c.textSecondary : c.onPrimary }}>
                              {l.title}
                            </T>
                            <T variant="caption" style={{ color: ns === 'locked' ? c.textTertiary : c.onPrimary, opacity: 0.85, marginTop: 2 }}>
                              {ns === 'locked' ? 'Complete the lessons before this to unlock it.' : `${l.minutes} min · ${QUIZZES[l.id]?.length ?? 0}-question check · up to +${XP.lessonBase + XP.perCorrect * (QUIZZES[l.id]?.length ?? 0) + XP.perfectBonus} XP`}
                            </T>
                            {ns !== 'locked' ? (
                              <Pressable
                                onPress={() => {
                                  setSelected(null);
                                  router.push({ pathname: '/lesson/[id]', params: { id: l.id } });
                                }}
                                style={({ pressed }) => [styles.popBtn, { backgroundColor: c.surface, opacity: pressed ? 0.85 : 1 }]}>
                                <T variant="subheading" tone="primary">
                                  {ns === 'done' ? 'Review  ·  +XP' : 'Start lesson'}
                                </T>
                              </Pressable>
                            ) : null}
                          </Animated.View>
                        ) : null}
                      </View>
                    );
                  })}
                  {/* Unit trophy */}
                  <Animated.View entering={FadeIn} style={{ marginTop: 6, alignItems: 'center', transform: [{ translateX: OFFSETS[(mod.lessons.length + mi * 3) % OFFSETS.length] }] }}>
                    <View style={[styles.trophy, { backgroundColor: complete ? LevelColors[mod.level] : c.backgroundElement, borderColor: complete ? c.primary : c.border }]}>
                      <Ionicons name="trophy" size={30} color={complete ? '#fff' : c.textTertiary} />
                    </View>
                  </Animated.View>
                </View>
              </View>
            );
          })}

          <Card onPress={() => router.push('/library')} variant="soft" style={{ marginTop: Spacing.four }}>
            <Row gap={12}>
              <Ionicons name="library" size={22} color={c.primary} />
              <View style={{ flex: 1 }}>
                <T variant="subheading">Resource Library</T>
                <T variant="caption" tone="secondary">
                  Coaching videos, books & listening lists
                </T>
              </View>
              <Ionicons name="chevron-forward" size={18} color={c.textTertiary} />
            </Row>
          </Card>
        </View>
      </ScrollView>
      </BlurTargetView>
      <Glass target={blurTarget} flat={!scrolled} edge={scrolled ? 'bottom' : undefined} style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top, paddingHorizontal: Spacing.three + 4 }}>
        <View style={{ width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center', paddingBottom: 4 }} onLayout={(e) => setHeaderH(e.nativeEvent.layout.height + insets.top)}>
          <TopStats />
        </View>
      </Glass>
      <View pointerEvents="box-none" style={styles.fabWrap}>
        <Button
          size="md"
          icon="locate"
          title="Jump to current"
          variant="secondary"
          style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 }}
          onPress={() => jump()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: Radius.lg, padding: Spacing.three },
  guide: { width: 44, height: 44, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  nodeBase: { position: 'absolute', width: NODE, height: NODE, borderRadius: NODE / 2, top: 10 + 6, left: 10 },
  nodeTop: { width: NODE, height: NODE, borderRadius: NODE / 2, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: NODE + 18, height: NODE + 18, borderRadius: (NODE + 18) / 2, borderWidth: 6, top: 1, left: 1 },
  bubble: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12, borderWidth: 2 },
  bubbleTail: { alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  pop: { width: 260, borderRadius: Radius.md, padding: 14, marginTop: 6 },
  popBtn: { marginTop: 10, borderRadius: Radius.sm, paddingVertical: 10, alignItems: 'center' },
  trophy: { width: 64, height: 64, borderRadius: 20, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  fabWrap: { position: 'absolute', right: 16, bottom: 16 },
});
