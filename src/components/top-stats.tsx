import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Ionicons, ProgressRing, Row, T } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { rankFor, xpToday } from '@/lib/gamification';
import { useAppStore } from '@/state/app-store';

/** Duolingo-style status bar: streak, daily-goal ring, total XP and rank. */
export function TopStats() {
  const c = useTheme();
  const { state, streak } = useAppStore();
  const today = xpToday(state);
  const rank = rankFor(state.xp);
  const practicedToday = today > 0;

  return (
    <Pressable onPress={() => router.push('/profile')} accessibilityLabel="Your progress">
      <Row style={{ justifyContent: 'space-between', paddingVertical: 6 }}>
        <Row gap={6} style={{ backgroundColor: c.surface, borderRadius: Radius.pill, paddingHorizontal: 12, height: 38, borderWidth: 1, borderColor: c.border }}>
          <Ionicons name="flame" size={20} color={practicedToday ? '#F2711C' : c.textTertiary} />
          <T variant="subheading" style={{ color: practicedToday ? '#F2711C' : c.textTertiary }}>
            {streak}
          </T>
        </Row>
        <Row gap={8} style={{ backgroundColor: c.surface, borderRadius: Radius.pill, paddingLeft: 4, paddingRight: 12, height: 38, borderWidth: 1, borderColor: c.border }}>
          <ProgressRing progress={today / state.dailyGoal} size={30} stroke={4}>
            <Ionicons name="flash" size={12} color={c.primary} />
          </ProgressRing>
          <T variant="callout" style={{ fontWeight: '700' }}>
            {Math.min(today, state.dailyGoal)}/{state.dailyGoal} XP
          </T>
        </Row>
        <Row gap={6} style={{ backgroundColor: c.surface, borderRadius: Radius.pill, paddingHorizontal: 12, height: 38, borderWidth: 1, borderColor: c.border }}>
          <Ionicons name={rank.icon as 'star'} size={17} color={c.primary} />
          <T variant="callout" tone="primary" style={{ fontWeight: '800' }}>
            {state.xp.toLocaleString()}
          </T>
        </Row>
      </Row>
      <View />
    </Pressable>
  );
}
