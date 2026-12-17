import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import { Card, Ionicons, Row, Screen, SectionHeader, T } from '@/components/ui';
import { LIBRARY } from '@/data/curriculum';
import { useTheme } from '@/hooks/use-theme';

export default function LibraryScreen() {
  const c = useTheme();
  return (
    <Screen edges={['bottom']}>
      <T tone="secondary">Hand-picked coaching videos, books and listening lists to deepen what you learn in Oris.</T>
      {LIBRARY.map((sec) => (
        <View key={sec.section}>
          <SectionHeader title={sec.section} />
          <View style={{ gap: 10 }}>
            {sec.items.map((r) => (
              <Card key={r.title} onPress={r.url ? () => WebBrowser.openBrowserAsync(r.url!).catch(() => {}) : undefined}>
                <Row gap={12} align="flex-start">
                  <Ionicons
                    name={r.kind === 'book' ? 'book' : r.kind === 'channel' ? 'logo-youtube' : 'play-circle'}
                    size={26}
                    color={r.kind === 'book' ? c.primary : '#E62117'}
                  />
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
                  {r.url ? <Ionicons name="open-outline" size={18} color={c.textTertiary} /> : null}
                </Row>
              </Card>
            ))}
          </View>
        </View>
      ))}
      <T variant="caption" tone="tertiary" style={{ marginTop: 24, textAlign: 'center' }}>
        Oris is not affiliated with the creators listed. All videos open on YouTube.
      </T>
    </Screen>
  );
}
