import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';

import { ExerciseCard } from '@/components/exercise-card';
import { Bullet, Button, Card, IconTile, Ionicons, LevelBadge, Row, Screen, SectionHeader, T, useHaptics } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { ALL_LESSONS, lessonById, moduleById, youtubeSearch } from '@/data/curriculum';
import { toolById } from '@/data/tools';
import { useTheme } from '@/hooks/use-theme';
import { QUIZZES } from '@/data/quizzes';
import { useAppStore, XP } from '@/state/app-store';

const open = (url: string) => WebBrowser.openBrowserAsync(url).catch(() => {});

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useTheme();
  const h = useHaptics();
  const { state, dispatch } = useAppStore();
  const lesson = lessonById(id);
  if (!lesson) return <Screen><T>Lesson not found.</T></Screen>;

  const mod = moduleById(lesson.moduleId);
  const done = state.completedLessons.includes(lesson.id);
  const idx = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const nextL = ALL_LESSONS[idx + 1];

  const hasQuiz = (QUIZZES[lesson.id]?.length ?? 0) > 0;
  const complete = () => {
    h.impact();
    if (hasQuiz) {
      router.push({ pathname: '/quiz/[id]', params: { id: lesson.id } });
      return;
    }
    dispatch({ type: 'completeLesson', id: lesson.id, stars: 3, xp: XP.lessonBase });
    router.back();
  };

  return (
    <Screen
      edges={['bottom']}
      footer={
        <View style={{ gap: 10 }}>
          {done ? (
            <>
              {nextL ? <Button title={`Next: ${nextL.title}`} icon="arrow-forward" onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: nextL.id } })} /> : null}
              {hasQuiz ? <Button title={`Practise again · ${'★'.repeat(state.lessonStars[lesson.id] ?? 1)}`} variant="secondary" icon="refresh" onPress={complete} /> : null}
            </>
          ) : (
            <Button title={hasQuiz ? 'Take the lesson check' : 'Complete lesson'} icon={hasQuiz ? 'school' : 'checkmark-circle'} onPress={complete} />
          )}
        </View>
      }>
      <Stack.Screen options={{ title: mod?.title ?? '' }} />
      <Row gap={8}>
        <LevelBadge level={lesson.level} />
        <Row gap={4}>
          <Ionicons name="time-outline" size={14} color={c.textTertiary} />
          <T variant="caption" tone="tertiary">
            {lesson.minutes} min
          </T>
        </Row>
        {done ? (
          <Row gap={4}>
            <Ionicons name="checkmark-circle" size={14} color={c.success} />
            <T variant="caption" tone="success">
              Completed
            </T>
          </Row>
        ) : null}
      </Row>
      <T variant="title" style={{ marginTop: 8 }}>
        {lesson.title}
      </T>
      <T variant="subheading" tone="secondary" style={{ marginTop: 6, fontWeight: '500' }}>
        {lesson.summary}
      </T>

      {lesson.sections.map((s) => (
        <View key={s.heading} style={{ marginTop: Spacing.four }}>
          <T variant="heading">{s.heading}</T>
          <T style={{ marginTop: 6 }}>{s.body}</T>
          {s.bullets?.map((b) => <Bullet key={b}>{b}</Bullet>)}
        </View>
      ))}

      {lesson.tips?.length ? (
        <Card variant="soft" style={{ marginTop: Spacing.four }}>
          <Row gap={8}>
            <Ionicons name="bulb" size={18} color={c.primary} />
            <T variant="overline" tone="primary">
              Coach tips
            </T>
          </Row>
          {lesson.tips.map((t) => (
            <Bullet key={t}>{t}</Bullet>
          ))}
        </Card>
      ) : null}

      {lesson.exercises?.length ? (
        <>
          <SectionHeader title="Practice" />
          <View style={{ gap: 10 }}>
            {lesson.exercises.map((e) => (
              <ExerciseCard key={e} id={e} />
            ))}
          </View>
        </>
      ) : null}

      {lesson.tool ? (
        <Card onPress={() => router.push(toolById(lesson.tool!.id).href)} style={{ marginTop: Spacing.three }}>
          <Row gap={12}>
            <IconTile icon="construct-outline" size={40} />
            <View style={{ flex: 1 }}>
              <T variant="overline" tone="tertiary">
                Studio
              </T>
              <T variant="subheading">{lesson.tool.label}</T>
            </View>
            <Ionicons name="arrow-forward" size={20} color={c.primary} />
          </Row>
        </Card>
      ) : null}

      {lesson.songs?.length ? (
        <>
          <SectionHeader title="Hear it in real gospel songs" />
          <Card style={{ paddingVertical: 4 }}>
            {lesson.songs.map((s, i) => (
              <Pressable key={s.title} onPress={() => open(youtubeSearch(`${s.artist} ${s.title}`))} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
              <Row gap={12} style={{ paddingVertical: 12, borderBottomWidth: i === lesson.songs!.length - 1 ? 0 : 0.5, borderBottomColor: c.border }}>
                <Ionicons name="logo-youtube" size={26} color="#E62117" />
                <View style={{ flex: 1 }}>
                  <T variant="subheading">{s.title}</T>
                  <T variant="caption" tone="secondary">
                    {s.artist}
                  </T>
                  <T variant="callout" style={{ marginTop: 4 }}>
                    Listen for: {s.focus}
                  </T>
                </View>
                <Ionicons name="open-outline" size={18} color={c.primary} />
              </Row>
              </Pressable>
            ))}
          </Card>
        </>
      ) : null}

      {lesson.resources?.length ? (
        <>
          <SectionHeader title="Resources" />
          <View style={{ gap: 10 }}>
            {lesson.resources.map((r) => (
              <Card key={r.title} onPress={r.url ? () => open(r.url!) : undefined}>
                <Row gap={12} align="flex-start">
                  <Ionicons name={r.kind === 'book' ? 'book' : 'play-circle'} size={26} color={r.kind === 'book' ? c.primary : '#E62117'} />
                  <View style={{ flex: 1 }}>
                    <T variant="subheading">{r.title}</T>
                    <T variant="caption" tone="secondary">
                      {r.author}
                    </T>
                    {r.note ? (
                      <T variant="callout" style={{ marginTop: 4 }}>
                        {r.note}
                      </T>
                    ) : null}
                  </View>
                </Row>
              </Card>
            ))}
          </View>
        </>
      ) : null}
    </Screen>
  );
}
