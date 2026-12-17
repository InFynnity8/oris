import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Card, GoldTile, Ionicons, LevelBadge, ProgressBar, Row, Screen, T, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { moduleById } from '@/data/curriculum';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/state/app-store';

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useTheme();
  const { state } = useAppStore();
  const mod = moduleById(id);
  if (!mod) return <Screen><T>Module not found.</T></Screen>;
  const done = new Set(state.completedLessons);
  const completed = mod.lessons.filter((l) => done.has(l.id)).length;

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: mod.title }} />
      <Row gap={14} align="flex-start">
        <GoldTile icon={mod.icon as IconName} size={60} />
        <View style={{ flex: 1 }}>
          <LevelBadge level={mod.level} />
          <T variant="title" style={{ marginTop: 6 }}>
            {mod.title}
          </T>
          <T tone="secondary">{mod.subtitle}</T>
        </View>
      </Row>
      <Row gap={10} style={{ marginTop: Spacing.three }}>
        <View style={{ flex: 1 }}>
          <ProgressBar progress={completed / mod.lessons.length} height={8} />
        </View>
        <T variant="callout" tone="secondary">
          {completed} of {mod.lessons.length} complete
        </T>
      </Row>

      <View style={{ marginTop: Spacing.four, gap: 10 }}>
        {mod.lessons.map((l, i) => {
          const isDone = done.has(l.id);
          return (
            <Card key={l.id} onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: l.id } })}>
              <Row gap={14}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDone ? c.primary : c.backgroundElement,
                  }}>
                  {isDone ? <Ionicons name="checkmark" size={20} color={c.onPrimary} /> : <T variant="subheading" tone="secondary">{i + 1}</T>}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <T variant="subheading">{l.title}</T>
                  <T variant="caption" tone="secondary" numberOfLines={2}>
                    {l.summary}
                  </T>
                  <Row gap={8} style={{ marginTop: 4 }}>
                    <LevelBadge level={l.level} />
                    <T variant="caption" tone="tertiary">
                      {l.minutes} min
                    </T>
                    {l.exercises?.length ? <Ionicons name="musical-notes" size={13} color={c.textTertiary} /> : null}
                    {l.songs?.length ? <Ionicons name="logo-youtube" size={13} color={c.textTertiary} /> : null}
                  </Row>
                </View>
                <Ionicons name="chevron-forward" size={18} color={c.textTertiary} />
              </Row>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}
