import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chip, Ionicons, Row, T, useHaptics } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { LEVELS, type Level } from '@/data/curriculum';
import { useTheme } from '@/hooks/use-theme';
import { scheduleReminders } from '@/lib/notifications';
import { useAppStore } from '@/state/app-store';

const GOALS = [
  { id: 'range', label: 'Find my voice type', icon: 'mic-outline' },
  { id: 'pitch', label: 'Sing in tune', icon: 'radio-outline' },
  { id: 'runs', label: 'Riffs & runs', icon: 'git-branch-outline' },
  { id: 'adlibs', label: 'Ad-libs & vamps', icon: 'flash-outline' },
  { id: 'harmony', label: 'Choir harmony', icon: 'people-outline' },
  { id: 'theory', label: 'Music theory', icon: 'musical-notes-outline' },
  { id: 'stage', label: 'Lead worship', icon: 'star-outline' },
  { id: 'health', label: 'Healthy voice', icon: 'heart-outline' },
] as const;

const STEPS = 4;

export default function Onboarding() {
  const c = useTheme();
  const h = useHaptics();
  const insets = useSafeAreaInsets();
  const { dispatch, state } = useAppStore();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [level, setLevel] = useState<Level>('beginner');
  const [goals, setGoals] = useState<string[]>(['range', 'pitch']);

  const finish = async (reminders: boolean) => {
    h.success();
    if (reminders) {
      const ok = await scheduleReminders(state.settings.reminderHour, state.settings.reminderMinute, name.trim());
      dispatch({ type: 'settings', patch: { reminders: ok } });
    } else {
      dispatch({ type: 'settings', patch: { reminders: false } });
    }
    dispatch({ type: 'patch', patch: { name: name.trim(), level, goals, onboarded: true } });
  };

  const next = () => {
    h.tap();
    setStep((s) => Math.min(STEPS, s + 1));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.background }}>
      <View style={[styles.wrap, { paddingTop: insets.top + Spacing.three, paddingBottom: insets.bottom + Spacing.four }]}>
        {/* Progress dots */}
        {step > 0 ? (
          <Row style={{ justifyContent: 'space-between' }}>
            <Pressable onPress={() => setStep((s) => s - 1)} hitSlop={12} accessibilityLabel="Back">
              <Ionicons name="chevron-back" size={26} color={c.text} />
            </Pressable>
            <Row gap={6}>
              {Array.from({ length: STEPS }, (_, i) => (
                <View key={i} style={{ height: 6, width: i + 1 === step ? 22 : 6, borderRadius: 3, backgroundColor: i + 1 <= step ? c.primary : c.backgroundSelected }} />
              ))}
            </Row>
            <View style={{ width: 26 }} />
          </Row>
        ) : null}

        <View style={{ flex: 1, justifyContent: step === 0 ? 'center' : 'flex-start', marginTop: step === 0 ? 0 : Spacing.five }}>
          {step === 0 && (
            <View style={{ alignItems: 'center' }}>
              <LinearGradient colors={c.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
                <Ionicons name="mic" size={56} color={c.onPrimary} />
              </LinearGradient>
              <T variant="overline" tone="primary" style={{ marginTop: Spacing.four }}>
                Gospel Vocal Studio
              </T>
              <T variant="display" style={{ fontSize: 44, lineHeight: 50, marginTop: 6 }}>
                Oris
              </T>
              <T tone="secondary" style={{ textAlign: 'center', marginTop: Spacing.two, maxWidth: 320 }}>
                Train your voice from first breath to leading the vamp — range, warm-ups, runs, ad-libs, harmony and stage craft.
              </T>
              <View style={{ marginTop: Spacing.five, gap: 12, alignSelf: 'stretch' }}>
                {[
                  ['radio-outline', 'Real-time pitch tuner & range test'],
                  ['flame-outline', 'Warm-ups fitted to your voice type'],
                  ['school-outline', '40+ lessons from beginner to pro'],
                ].map(([icon, text]) => (
                  <Row key={text} gap={12}>
                    <Ionicons name={icon as 'mic'} size={20} color={c.primary} />
                    <T variant="callout">{text}</T>
                  </Row>
                ))}
              </View>
            </View>
          )}

          {step === 1 && (
            <View>
              <T variant="title">What should we call you?</T>
              <T tone="secondary" style={{ marginTop: 6 }}>
                Your coach likes to know your name.
              </T>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your first name"
                placeholderTextColor={c.textTertiary}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={next}
                style={[styles.input, { color: c.text, backgroundColor: c.surface, borderColor: c.border }]}
              />
            </View>
          )}

          {step === 2 && (
            <View>
              <T variant="title">Where are you on your journey?</T>
              <T tone="secondary" style={{ marginTop: 6 }}>
                We&apos;ll tailor your daily warm-up and lessons.
              </T>
              <View style={{ gap: 10, marginTop: Spacing.four }}>
                {LEVELS.map((l) => {
                  const active = l.id === level;
                  return (
                    <Card
                      key={l.id}
                      onPress={() => setLevel(l.id)}
                      style={{ borderColor: active ? c.primary : c.border, borderWidth: active ? 2 : StyleSheet.hairlineWidth }}>
                      <Row style={{ justifyContent: 'space-between' }}>
                        <View>
                          <T variant="subheading">{l.label}</T>
                          <T variant="caption" tone="secondary">
                            {l.blurb}
                          </T>
                        </View>
                        <Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={active ? c.primary : c.textTertiary} />
                      </Row>
                    </Card>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View>
              <T variant="title">What do you want to work on?</T>
              <T tone="secondary" style={{ marginTop: 6 }}>
                Pick as many as you like.
              </T>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: Spacing.four }}>
                {GOALS.map((g) => (
                  <Chip
                    key={g.id}
                    label={g.label}
                    icon={g.icon}
                    selected={goals.includes(g.id)}
                    onPress={() => setGoals((cur) => (cur.includes(g.id) ? cur.filter((x) => x !== g.id) : [...cur, g.id]))}
                  />
                ))}
              </View>
            </View>
          )}

          {step === 4 && (
            <View style={{ alignItems: 'center', marginTop: Spacing.five }}>
              <View style={[styles.bell, { backgroundColor: c.accentSoft }]}>
                <Ionicons name="notifications" size={44} color={c.primary} />
              </View>
              <T variant="title" style={{ textAlign: 'center', marginTop: Spacing.four }}>
                Build a daily habit
              </T>
              <T tone="secondary" style={{ textAlign: 'center', marginTop: 6, maxWidth: 320 }}>
                Great singers practise a little every day. Get a gentle reminder with a coaching tip each evening.
              </T>
            </View>
          )}
        </View>

        {step === 0 && <Button title="Get started" icon="arrow-forward" onPress={next} />}
        {step === 1 && <Button title="Continue" onPress={next} disabled={!name.trim()} />}
        {(step === 2 || step === 3) && <Button title="Continue" onPress={next} />}
        {step === 4 && (
          <View style={{ gap: 10 }}>
            <Button title="Turn on reminders" icon="notifications-outline" onPress={() => finish(true)} />
            <Button title="Not now" variant="ghost" onPress={() => finish(false)} />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: Spacing.four, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
  logo: { width: 112, height: 112, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  input: { marginTop: Spacing.four, height: 56, borderRadius: Radius.md, borderWidth: 1, paddingHorizontal: 18, fontSize: 18, fontWeight: '600' },
  bell: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
});
