import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, IconTile, Ionicons, Row, Screen, T, type IconName } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { TOOLS } from '@/data/tools';
import { TopStats } from '@/components/top-stats';
import { useTheme } from '@/hooks/use-theme';

export default function StudioScreen() {
  const c = useTheme();
  const [featured, ...rest] = TOOLS;
  return (
    <Screen header={<TopStats />}>
      <T variant="display">Studio</T>
      <T tone="secondary" style={{ marginTop: 4 }}>
        Pro tools for daily practice.
      </T>

      <Pressable onPress={() => router.push(featured.href)} style={({ pressed }) => ({ marginTop: Spacing.three, opacity: pressed ? 0.92 : 1 })}>
        <LinearGradient colors={c.heroGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.featured, { borderColor: c.border }]}>
          <Row style={{ justifyContent: 'space-between' }} align="flex-start">
            <View style={{ flex: 1 }}>
              <T variant="overline" tone="primary">
                Featured
              </T>
              <T variant="title" style={{ marginTop: 6 }}>
                {featured.title}
              </T>
              <T tone="secondary" style={{ marginTop: 4 }}>
                See every note you sing in real time — pitch, cents and a scrolling pitch trail to spot drift and vibrato.
              </T>
            </View>
            <IconTile icon={featured.icon as IconName} size={56} />
          </Row>
          {/* Decorative needle scale */}
          <Row gap={5} style={{ marginTop: Spacing.three, justifyContent: 'center' }}>
            {Array.from({ length: 21 }, (_, i) => (
              <View
                key={i}
                style={{
                  width: 3,
                  height: i === 10 ? 26 : i % 5 === 0 ? 18 : 11,
                  borderRadius: 2,
                  backgroundColor: i === 10 ? c.primary : c.textTertiary,
                  opacity: i === 10 ? 1 : 0.5,
                }}
              />
            ))}
          </Row>
        </LinearGradient>
      </Pressable>

      <View style={styles.grid}>
        {rest.map((t) => (
          <Card key={t.id} onPress={() => router.push(t.href)} style={styles.item}>
            <IconTile icon={t.icon as IconName} />
            <T variant="subheading" style={{ marginTop: 12 }}>
              {t.title}
            </T>
            <T variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {t.subtitle}
            </T>
          </Card>
        ))}
      </View>

      <Card variant="soft" style={{ marginTop: Spacing.four }}>
        <Row gap={10} align="flex-start">
          <Ionicons name="headset" size={20} color={c.primary} />
          <T variant="callout" tone="secondary" style={{ flex: 1 }}>
            For the most accurate pitch reading, sing about 20–40 cm from your phone in a quiet room. Headphones help when a reference tone plays while you sing.
          </T>
        </Row>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  featured: { borderRadius: Radius.xl, padding: Spacing.four, borderWidth: StyleSheet.hairlineWidth },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: Spacing.three },
  item: { flexBasis: '47%', flexGrow: 1, minHeight: 132 },
});
