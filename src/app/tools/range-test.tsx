import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Share, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';

import { Bullet, Button, Card, GoldTile, IconButton, Ionicons, Row, Screen, SectionHeader, T, useHaptics } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { VIDEO_RANGE_TEST } from '@/data/modules-core';
import { classifyRange, VOICE_TYPES } from '@/data/voice-types';
import { usePitchDetector, type LiveReading } from '@/hooks/use-pitch-detector';
import { useTheme } from '@/hooks/use-theme';
import { playOneShot } from '@/lib/audio-engine';
import { labelToMidi, midiToLabel } from '@/lib/music';
import { shareRangeReportPdf } from '@/lib/range-pdf';
import { passaggioLabel } from '@/lib/range-report';
import { formatTestDate, rangeShareMessage } from '@/lib/range-share';
import { noteEvents } from '@/lib/synth';
import { useAppStore, XP } from '@/state/app-store';

type Phase = 'intro' | 'low' | 'high' | 'result';

/** A note only counts once it has been held steadily (~0.4 s). */
const HOLD_FRAMES = 8;

function RangeChart({ low, high }: { low: number; high: number }) {
  const c = useTheme();
  const min = labelToMidi('C2');
  const max = labelToMidi('C6');
  const W = 320;
  const rowH = 26;
  const H = VOICE_TYPES.length * rowH + 30;
  const x = (m: number) => 70 + ((m - min) / (max - min)) * (W - 80);
  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
      {[36, 48, 60, 72, 84].map((m) => (
        <SvgText key={m} x={x(m)} y={H - 4} fontSize={9} fill={c.textTertiary} textAnchor="middle">
          {midiToLabel(m)}
        </SvgText>
      ))}
      {VOICE_TYPES.map((v, i) => (
        <SvgText key={v.id} x={0} y={i * rowH + 17} fontSize={10.5} fill={c.textSecondary}>
          {v.name.split(' ')[0]}
        </SvgText>
      ))}
      {VOICE_TYPES.map((v, i) => (
        <Rect key={v.id} x={x(v.low)} y={i * rowH + 6} width={x(v.high) - x(v.low)} height={14} rx={7} fill={v.color} opacity={0.35} />
      ))}
      <Rect x={x(low)} y={0} width={Math.max(2, x(high) - x(low))} height={VOICE_TYPES.length * rowH + 4} rx={6} fill={c.primary} opacity={0.14} />
      <Line x1={x(low)} x2={x(low)} y1={0} y2={VOICE_TYPES.length * rowH + 4} stroke={c.primary} strokeWidth={2} />
      <Line x1={x(high)} x2={x(high)} y1={0} y2={VOICE_TYPES.length * rowH + 4} stroke={c.primary} strokeWidth={2} />
    </Svg>
  );
}

export default function RangeTest() {
  const c = useTheme();
  const h = useHaptics();
  const { state, dispatch } = useAppStore();
  // A saved result opens straight away, so it can be revisited anytime without retaking the test.
  const saved = state.range;
  const [phase, setPhase] = useState<Phase>(saved ? 'result' : 'intro');
  const [low, setLow] = useState<number | null>(saved?.low ?? null);
  const [high, setHigh] = useState<number | null>(saved?.high ?? null);
  const hold = useRef<{ midi: number; count: number }>({ midi: 0, count: 0 });
  const phaseRef = useRef<Phase>(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const onReading = (r: LiveReading | null) => {
    if (!r || r.clarity < 0.85) {
      hold.current = { midi: 0, count: 0 };
      return;
    }
    if (Math.abs(r.exact - hold.current.midi) <= 0.6) hold.current.count++;
    else hold.current = { midi: r.midi, count: 1 };
    if (hold.current.count === HOLD_FRAMES) {
      const m = hold.current.midi;
      if (phaseRef.current === 'low') setLow((cur) => (cur == null || m < cur ? m : cur));
      if (phaseRef.current === 'high') setHigh((cur) => (cur == null || m > cur ? m : cur));
    }
  };

  const { reading, listening, error, start, stop } = usePitchDetector({ a4: state.settings.a4, onReading });

  const begin = async (p: Phase) => {
    hold.current = { midi: 0, count: 0 };
    setPhase(p);
    if (!listening) await start();
  };

  const ranked = low != null && high != null ? classifyRange(low, high) : [];
  const best = ranked[0]?.type;

  /** Saves the result the moment the test ends, so it is never lost. */
  const finish = () => {
    stop();
    h.success();
    if (low != null && high != null) {
      const top = classifyRange(low, high)[0]?.type;
      dispatch({
        type: 'patch',
        patch: { range: { low, high }, rangeTestedAt: new Date().toISOString(), ...(state.voiceType ? null : top ? { voiceType: top.id } : null) },
      });
      dispatch({ type: 'awardXp', amount: state.range ? 5 : XP.rangeTest });
    }
    setPhase('result');
  };

  const useAsVoiceType = () => {
    if (!best) return;
    h.success();
    dispatch({ type: 'patch', patch: { voiceType: best.id } });
  };

  const share = () => {
    if (!best || low == null || high == null) return;
    Share.share({ message: rangeShareMessage({ name: state.name, low, high, type: best, testedAt: state.rangeTestedAt }) }).catch(() => {});
  };

  const [exporting, setExporting] = useState(false);
  const exportPdf = async () => {
    if (!best || low == null || high == null || exporting) return;
    setExporting(true);
    try {
      const alsoFits = ranked[1] && ranked[0].score - ranked[1].score < 4 ? ranked[1].type : null;
      await shareRangeReportPdf({ name: state.name, low, high, type: best, alsoFits, testedAt: state.rangeTestedAt, a4: state.settings.a4 });
    } catch (e) {
      console.warn('PDF export failed', e);
    } finally {
      setExporting(false);
    }
  };

  const retake = () => {
    setLow(null);
    setHigh(null);
    hold.current = { midi: 0, count: 0 };
    setPhase('intro');
  };
  const testedOn = formatTestDate(state.rangeTestedAt);

  const capture = phase === 'low' ? low : high;
  const setCapture = phase === 'low' ? setLow : setHigh;

  return (
    <Screen
      edges={['bottom']}
      footer={
        phase === 'intro' ? (
          <Button title="Start the test" icon="mic" onPress={() => begin('low')} />
        ) : phase === 'result' ? (
          best ? (
            <View style={{ gap: 10 }}>
              {state.voiceType !== best.id ? <Button title={`Set ${best.name} as my voice type`} icon="checkmark-circle" onPress={useAsVoiceType} /> : null}
              <Button title="Share my result" icon="share-social" variant={state.voiceType !== best.id ? 'secondary' : 'gold'} onPress={share} />
            </View>
          ) : undefined
        ) : (
          <Button
            title={phase === 'low' ? 'Next: highest note' : 'See my result'}
            icon="arrow-forward"
            disabled={capture == null}
            onPress={() => (phase === 'low' ? begin('high') : finish())}
          />
        )
      }>
      {phase === 'intro' && (
        <>
          <Row gap={14}>
            <GoldTile icon="stats-chart" size={56} />
            <View style={{ flex: 1 }}>
              <T variant="title">Find your voice type</T>
              <T tone="secondary">About 2 minutes · needs your microphone</T>
            </View>
          </Row>
          <SectionHeader title="How it works" />
          <Bullet>Warm up first with a few lip trills — a cold voice under-reports its range.</Bullet>
          <Bullet>Step 1: slide down to your lowest comfortable note and hold it on &quot;ah&quot; or &quot;oh&quot;.</Bullet>
          <Bullet>Step 2: slide up to your highest clear note (head voice counts) and hold it.</Bullet>
          <Bullet>Only notes you hold steadily for about half a second are counted, so no squeaks or growls.</Bullet>
          <Bullet>Never strain. A comfortable range gives the most useful result.</Bullet>

          <Card onPress={() => WebBrowser.openBrowserAsync(VIDEO_RANGE_TEST.url)} style={{ marginTop: Spacing.four }}>
            <Row gap={12}>
              <Ionicons name="logo-youtube" size={30} color="#E62117" />
              <View style={{ flex: 1 }}>
                <T variant="subheading">Sing along with a coach</T>
                <T variant="caption" tone="secondary">
                  {VIDEO_RANGE_TEST.title} · {VIDEO_RANGE_TEST.author}
                </T>
              </View>
              <Ionicons name="open-outline" size={18} color={c.primary} />
            </Row>
          </Card>
          {error ? (
            <T tone="danger" style={{ marginTop: 10, textAlign: 'center' }}>
              {error}
            </T>
          ) : null}
        </>
      )}

      {(phase === 'low' || phase === 'high') && (
        <>
          <T variant="overline" tone="primary">
            Step {phase === 'low' ? '1' : '2'} of 2
          </T>
          <T variant="title" style={{ marginTop: 4 }}>
            {phase === 'low' ? 'Your lowest note' : 'Your highest note'}
          </T>
          <T tone="secondary" style={{ marginTop: 4 }}>
            {phase === 'low' ? 'Sigh down on "ah" and hold the lowest note that still has a clear tone.' : 'Siren up on "oo" or "ee" and hold the highest clear note. Falsetto is fine.'}
          </T>

          <Card style={{ marginTop: Spacing.four, alignItems: 'center', paddingVertical: Spacing.four }}>
            <T variant="overline" tone="tertiary">
              Hearing
            </T>
            <T style={{ fontSize: 44, lineHeight: 50, fontWeight: '800', color: reading ? c.text : c.textTertiary }}>{reading ? reading.label : '–'}</T>
            <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: c.border, marginVertical: Spacing.three }} />
            <T variant="overline" tone="tertiary">
              {phase === 'low' ? 'Lowest held' : 'Highest held'}
            </T>
            <Row gap={16} style={{ marginTop: 4 }}>
              <IconButton icon="remove" onPress={() => setCapture((v) => (v == null ? null : v - 1))} accessibilityLabel="Lower" />
              <T style={{ fontSize: 56, lineHeight: 62, fontWeight: '800', color: capture != null ? c.primary : c.textTertiary, minWidth: 120, textAlign: 'center' }}>
                {capture != null ? midiToLabel(capture) : '—'}
              </T>
              <IconButton icon="add" onPress={() => setCapture((v) => (v == null ? null : v + 1))} accessibilityLabel="Raise" />
            </Row>
            {capture != null ? (
              <Button
                size="md"
                variant="ghost"
                icon="volume-high"
                title={`Play ${midiToLabel(capture)}`}
                onPress={() => playOneShot(`ref-${capture}`, noteEvents([capture], { duration: 1.4 }))}
              />
            ) : null}
          </Card>

          <Button
            style={{ marginTop: Spacing.two }}
            variant="ghost"
            title="Reset this step"
            onPress={() => {
              setCapture(null);
              hold.current = { midi: 0, count: 0 };
            }}
          />
        </>
      )}

      {phase === 'result' && best && low != null && high != null && (
        <>
          <Card style={{ alignItems: 'center', paddingVertical: Spacing.four }}>
            <T variant="overline" tone="primary">
              Your voice type
            </T>
            <T variant="display" style={{ marginTop: 6, color: best.color }}>
              {best.name}
            </T>
            <T variant="subheading" tone="secondary" style={{ marginTop: 4 }}>
              Range {midiToLabel(low)} – {midiToLabel(high)} · {high - low} semitones ({((high - low) / 12).toFixed(1)} oct)
            </T>
            {testedOn ? (
              <T variant="caption" tone="tertiary" style={{ marginTop: 6 }}>
                Saved · tested {testedOn}
              </T>
            ) : null}
          </Card>

          <Card style={{ marginTop: Spacing.three }}>
            <RangeChart low={low} high={high} />
          </Card>

          <SectionHeader title={`About the ${best.name}`} />
          <T>{best.description}</T>
          <Bullet>Comfort zone (tessitura): {midiToLabel(best.tessitura[0])} – {midiToLabel(best.tessitura[1])}</Bullet>
          <Bullet>First passaggio (primo): around {passaggioLabel(best.primo)}</Bullet>
          <Bullet>Second passaggio (secondo): around {passaggioLabel(best.secondo)}</Bullet>
          {best.passaggioVariants ? <Bullet>{best.passaggioVariants}</Bullet> : null}
          <Bullet>Choir: {best.choirPart}</Bullet>
          <Bullet>In gospel: {best.gospelRole}</Bullet>
          <Bullet>Listen to: {best.listenTo.join(', ')}</Bullet>
          {ranked[1] && ranked[0].score - ranked[1].score < 4 ? (
            <Card variant="soft" style={{ marginTop: Spacing.three }}>
              <T variant="callout">
                Your range also fits <T variant="callout" style={{ fontWeight: '700' }}>{ranked[1].type.name}</T>. Timbre and where you feel most comfortable decide it. A coach can confirm.
              </T>
            </Card>
          ) : null}

          <Button
            style={{ marginTop: Spacing.three }}
            variant="secondary"
            icon="document-text"
            title={exporting ? 'Preparing PDF…' : 'Download PDF report'}
            disabled={exporting}
            onPress={exportPdf}
          />
          <Button style={{ marginTop: Spacing.two }} variant="ghost" title="Retake the test" icon="refresh" onPress={retake} />
        </>
      )}

      <SectionHeader title="Or choose manually" />
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {VOICE_TYPES.map((v) => (
          <Button
            key={v.id}
            size="md"
            variant={state.voiceType === v.id ? 'gold' : 'secondary'}
            title={v.name.split(' ')[0]}
            onPress={() => dispatch({ type: 'patch', patch: { voiceType: v.id } })}
          />
        ))}
      </Row>
    </Screen>
  );
}
