import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Platform, Share, Switch, View } from 'react-native';

import { TopStats } from '@/components/top-stats';
import { Card, GoldTile, IconButton, Ionicons, ListRow, ProgressBar, ProgressRing, Row, Screen, SectionHeader, Segmented, T, useHaptics, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { ALL_LESSONS, LEVELS } from '@/data/curriculum';
import { voiceTypeById } from '@/data/voice-types';
import { useTheme } from '@/hooks/use-theme';
import { midiToLabel } from '@/lib/music';
import { cancelReminders, scheduleReminders, sendTestNotification } from '@/lib/notifications';
import { ACHIEVEMENTS, RANKS, rankFor, unlockedAchievements } from '@/lib/gamification';
import { DAILY_GOALS, todayKey, useAppStore, type ThemePreference } from '@/state/app-store';

const fmtTime = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T variant="title">{value}</T>
      <T variant="caption" tone="secondary">
        {label}
      </T>
    </View>
  );
}

export default function ProfileScreen() {
  const c = useTheme();
  const h = useHaptics();
  const { state, dispatch, updateSettings, streak } = useAppStore();
  const s = state.settings;
  const vt = voiceTypeById(state.voiceType);
  const totalMinutes = state.practiceLog.reduce((a, p) => a + p.minutes, 0);
  const rank = rankFor(state.xp);
  const unlocked = new Set(unlockedAchievements(state).map((a) => a.id));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = todayKey(d);
    return { key, label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), today: i === 6, xp: state.xpLog.find((e) => e.date === key)?.xp ?? 0 };
  });
  const weekMax = Math.max(state.dailyGoal, ...week.map((d) => d.xp));
  const accuracy = state.earTraining.total ? Math.round((state.earTraining.correct / state.earTraining.total) * 100) : 0;

  const applyReminders = async (enabled: boolean, hour = s.reminderHour, minute = s.reminderMinute) => {
    updateSettings({ reminders: enabled, reminderHour: hour, reminderMinute: minute });
    if (!enabled) return cancelReminders();
    const ok = await scheduleReminders(hour, minute, state.name);
    if (!ok && Platform.OS !== 'web') {
      updateSettings({ reminders: false });
      Alert.alert('Notifications are off', 'Enable notifications for Oris in your device settings to get practice reminders.');
    }
  };

  const shiftTime = (deltaMin: number) => {
    const total = (s.reminderHour * 60 + s.reminderMinute + deltaMin + 1440) % 1440;
    applyReminders(true, Math.floor(total / 60), total % 60);
  };

  return (
    <Screen header={<TopStats />}>
      <Row gap={14}>
        <ProgressRing progress={state.completedLessons.length / ALL_LESSONS.length} size={72} stroke={6}>
          <T variant="title" tone="primary">
            {(state.name || 'S').charAt(0).toUpperCase()}
          </T>
        </ProgressRing>
        <View style={{ flex: 1 }}>
          <T variant="title">{state.name || 'Singer'}</T>
          <T tone="secondary">
            {LEVELS.find((l) => l.id === state.level)?.label} · {vt ? vt.name : 'Voice type not set'}
          </T>
        </View>
      </Row>

      <Card style={{ marginTop: Spacing.four }}>
        <Row>
          <Stat value={streak} label="Day streak" />
          <Stat value={state.completedLessons.length} label="Lessons" />
          <Stat value={state.xp} label="Total XP" />
          <Stat value={`${accuracy}%`} label="Ear acc." />
        </Row>
      </Card>

      {/* Rank */}
      <Card style={{ marginTop: Spacing.three }}>
        <Row gap={14}>
          <GoldTile icon={rank.icon as IconName} size={52} />
          <View style={{ flex: 1, gap: 6 }}>
            <T variant="overline" tone="tertiary">
              Rank {rank.index + 1} of {RANKS.length}
            </T>
            <T variant="heading">{rank.title}</T>
            <ProgressBar progress={rank.progress} height={8} />
            <T variant="caption" tone="secondary">
              {rank.next ? `${rank.toNext} XP to ${rank.next.title}` : 'You reached the top rank!'} · {totalMinutes} min practised
            </T>
          </View>
        </Row>
      </Card>

      {/* Weekly XP */}
      <SectionHeader title="This week" />
      <Card>
        <Row style={{ alignItems: 'flex-end', justifyContent: 'space-between', height: 120 }}>
          {week.map((d) => (
            <View key={d.key} style={{ alignItems: 'center', flex: 1, gap: 6 }}>
              <T variant="caption" tone="tertiary" style={{ fontSize: 10 }}>
                {d.xp || ''}
              </T>
              <View style={{ width: 22, height: Math.max(4, (d.xp / weekMax) * 80), borderRadius: 6, backgroundColor: d.xp >= state.dailyGoal ? c.primary : d.xp > 0 ? c.primary + '88' : c.backgroundSelected }} />
              <T variant="caption" tone={d.today ? 'primary' : 'secondary'} style={{ fontWeight: d.today ? '800' : '500' }}>
                {d.label}
              </T>
            </View>
          ))}
        </Row>
      </Card>

      <SectionHeader title="Daily goal" />
      <Segmented
        options={DAILY_GOALS.map((g) => ({ label: `${g.label} ${g.xp}`, value: g.xp }))}
        value={state.dailyGoal}
        onChange={(dailyGoal) => dispatch({ type: 'patch', patch: { dailyGoal } })}
      />

      {/* Achievements */}
      <SectionHeader title={`Achievements · ${unlocked.size}/${ACHIEVEMENTS.length}`} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {ACHIEVEMENTS.map((a) => {
          const p = Math.min(1, a.progress(state, streak));
          const on = p >= 1;
          return (
            <View key={a.id} style={{ width: '31%', flexGrow: 1, alignItems: 'center', padding: 10, borderRadius: 16, backgroundColor: c.surface, borderWidth: 1, borderColor: on ? c.primary : c.border }}>
              <ProgressRing progress={p} size={56} stroke={4}>
                <Ionicons name={(on ? a.icon : 'lock-closed') as 'star'} size={22} color={on ? c.primary : c.textTertiary} />
              </ProgressRing>
              <T variant="caption" style={{ fontWeight: '700', marginTop: 6, textAlign: 'center' }} numberOfLines={1}>
                {a.title}
              </T>
              <T variant="caption" tone="tertiary" style={{ fontSize: 10.5, textAlign: 'center' }} numberOfLines={2}>
                {a.description}
              </T>
            </View>
          );
        })}
      </View>

      <SectionHeader title="Voice" />
      <Card style={{ paddingVertical: 4 }}>
        <ListRow
          icon="mic-outline"
          title={vt ? vt.name : 'Find your voice type'}
          subtitle={state.range ? `Measured range ${midiToLabel(state.range.low)} – ${midiToLabel(state.range.high)}` : 'Take the range test'}
          onPress={() => router.push('/tools/range-test')}
        />
        <View style={{ paddingVertical: 12 }}>
          <T variant="subheading" style={{ marginBottom: 8 }}>
            Experience level
          </T>
          <Segmented
            options={LEVELS.map((l) => ({ label: l.label, value: l.id }))}
            value={state.level}
            onChange={(level) => dispatch({ type: 'patch', patch: { level } })}
          />
        </View>
      </Card>

      <SectionHeader title="Appearance" />
      <Card>
        <Segmented<ThemePreference>
          options={[
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
          value={s.theme}
          onChange={(theme) => updateSettings({ theme })}
        />
      </Card>

      <SectionHeader title="Practice reminders" />
      <Card style={{ paddingVertical: 4 }}>
        <ListRow
          icon="notifications-outline"
          title="Daily reminder"
          subtitle="A rotating coaching tip each day"
          right={<Switch value={s.reminders} onValueChange={(v) => applyReminders(v)} trackColor={{ true: c.primary, false: c.backgroundSelected }} thumbColor="#fff" />}
        />
        <Row style={{ paddingVertical: 12, justifyContent: 'space-between', opacity: s.reminders ? 1 : 0.4 }}>
          <T variant="subheading">Time</T>
          <Row gap={12}>
            <IconButton icon="remove" size={34} onPress={() => shiftTime(-30)} accessibilityLabel="Earlier" />
            <T variant="mono" style={{ minWidth: 84, textAlign: 'center', fontSize: 16 }}>
              {fmtTime(s.reminderHour, s.reminderMinute)}
            </T>
            <IconButton icon="add" size={34} onPress={() => shiftTime(30)} accessibilityLabel="Later" />
          </Row>
        </Row>
        <ListRow
          icon="paper-plane-outline"
          title="Send a test notification"
          last
          onPress={async () => {
            const ok = await sendTestNotification();
            if (!ok) Alert.alert('Notifications unavailable', 'Allow notifications for Oris in Settings.');
          }}
        />
      </Card>
      {state.pushToken ? (
        <T variant="caption" tone="tertiary" style={{ marginTop: 8 }} onLongPress={() => Share.share({ message: state.pushToken! })}>
          Push enabled · long-press to share device token
        </T>
      ) : null}

      <SectionHeader title="Preferences" />
      <Card style={{ paddingVertical: 4 }}>
        <ListRow
          icon="phone-portrait-outline"
          title="Haptic feedback"
          right={<Switch value={s.haptics} onValueChange={(haptics) => updateSettings({ haptics })} trackColor={{ true: c.primary, false: c.backgroundSelected }} thumbColor="#fff" />}
        />
        <Row style={{ paddingVertical: 12, justifyContent: 'space-between' }}>
          <View>
            <T variant="subheading">Tuner calibration</T>
            <T variant="caption" tone="secondary">
              Reference pitch A4
            </T>
          </View>
          <Row gap={12}>
            <IconButton icon="remove" size={34} onPress={() => updateSettings({ a4: Math.max(415, s.a4 - 1) })} accessibilityLabel="Lower A4" />
            <T variant="mono" style={{ minWidth: 64, textAlign: 'center', fontSize: 16 }}>
              {s.a4} Hz
            </T>
            <IconButton icon="add" size={34} onPress={() => updateSettings({ a4: Math.min(466, s.a4 + 1) })} accessibilityLabel="Raise A4" />
          </Row>
        </Row>
      </Card>

      <SectionHeader title="About" />
      <Card style={{ paddingVertical: 4 }}>
        <ListRow icon="library-outline" title="Resource library" onPress={() => router.push('/library')} />
        <ListRow
          icon="refresh-outline"
          title="Reset progress"
          subtitle="Clears lessons, streaks and settings"
          last
          onPress={() =>
            Alert.alert('Reset everything?', 'This clears your progress, voice type and settings.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Reset',
                style: 'destructive',
                onPress: () => {
                  h.error();
                  cancelReminders();
                  dispatch({ type: 'reset' });
                },
              },
            ])
          }
        />
      </Card>
      <Row gap={6} style={{ justifyContent: 'center', marginTop: Spacing.four }}>
        <Ionicons name="musical-note" size={14} color={c.textTertiary} />
        <T variant="caption" tone="tertiary">
          Oris v{Constants.expoConfig?.version ?? '1.0.0'} · Gospel Vocal Studio
        </T>
      </Row>
    </Screen>
  );
}
