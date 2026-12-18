import { LinearGradient } from 'expo-linear-gradient';
import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeInUp, ZoomIn } from 'react-native-reanimated';

import { Confetti } from '@/components/confetti';
import { Button, Ionicons, T, useHaptics } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { unlockedAchievements, type Achievement } from '@/lib/gamification';
import { useAppStore } from '@/state/app-store';

/** Celebrates newly unlocked achievements (one at a time), outside of quizzes. */
export function AchievementWatcher() {
  const c = useTheme();
  const h = useHaptics();
  const { state, dispatch } = useAppStore();
  const pathname = usePathname();
  const [showing, setShowing] = useState<Achievement | null>(null);

  const pending = state.onboarded ? unlockedAchievements(state).find((a) => !state.achievementsSeen.includes(a.id)) : undefined;
  // Never interrupt a quiz or the first-run tour.
  const inQuiz = pathname.startsWith('/quiz') || pathname.startsWith('/tour');

  useEffect(() => {
    if (!pending || showing || inQuiz) return;
    const t = setTimeout(() => {
      setShowing(pending);
      h.success();
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending?.id, showing, inQuiz]);

  const close = () => {
    if (showing) dispatch({ type: 'seeAchievement', id: showing.id });
    setShowing(null);
  };

  return (
    <Modal visible={!!showing} transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Confetti count={28} />
        {showing ? (
          <Animated.View entering={ZoomIn.duration(320).easing(Easing.out(Easing.cubic))} style={[styles.card, { backgroundColor: c.surface }]}>
            <T variant="overline" tone="primary">
              Achievement unlocked
            </T>
            <LinearGradient colors={c.gradient} style={styles.badge}>
              <Ionicons name={showing.icon as 'star'} size={52} color={c.onPrimary} />
            </LinearGradient>
            <Animated.View entering={FadeInUp.delay(200)} style={{ alignItems: 'center' }}>
              <T variant="title" style={{ textAlign: 'center' }}>
                {showing.title}
              </T>
              <T tone="secondary" style={{ textAlign: 'center', marginTop: 4 }}>
                {showing.description}
              </T>
            </Animated.View>
            <Button style={{ marginTop: Spacing.four, alignSelf: 'stretch' }} title="Awesome!" onPress={close} />
          </Animated.View>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  card: { width: '100%', maxWidth: 360, borderRadius: Radius.xl, padding: Spacing.four, alignItems: 'center' },
  badge: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', marginVertical: Spacing.four },
});
