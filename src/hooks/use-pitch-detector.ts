import { requestRecordingPermissionsAsync, useAudioStream, type AudioStreamBuffer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

import { setRecordingEnabled } from '@/lib/audio-engine';
import { describeFrequency } from '@/lib/music';
import { AnalysisWindow, detectPitch, PitchSmoother, toMonoFloat } from '@/lib/pitch';

export type LiveReading = {
  freq: number;
  midi: number;
  cents: number;
  label: string;
  /** Fractional MIDI (for drawing pitch curves). */
  exact: number;
  clarity: number;
  rms: number;
  t: number;
};

type Options = { a4?: number; onReading?: (r: LiveReading | null) => void };

/**
 * Live microphone pitch detection. Analysis runs ~20×/s on a 64 ms window;
 * a short median filter suppresses octave glitches.
 */
export function usePitchDetector({ a4 = 440, onReading }: Options = {}) {
  const [reading, setReading] = useState<LiveReading | null>(null);
  const [level, setLevel] = useState(0);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const windowRef = useRef<AnalysisWindow | null>(null);
  const smoother = useRef(new PitchSmoother(5));
  const onReadingRef = useRef(onReading);
  const a4Ref = useRef(a4);
  useEffect(() => {
    onReadingRef.current = onReading;
    a4Ref.current = a4;
  });

  const handleBuffer = useCallback((buf: AudioStreamBuffer) => {
    const sr = buf.sampleRate || 48000;
    if (!windowRef.current) windowRef.current = new AnalysisWindow(Math.round(sr * 0.064), Math.round(sr / 20));
    const samples = toMonoFloat(buf.data, buf.channels || 1);
    const frame = windowRef.current.push(samples);
    if (!frame) return;
    const res = detectPitch(frame, { sampleRate: sr });
    setLevel(Math.min(1, res.rms * 6));
    const f = res.clarity > 0.8 ? smoother.current.push(res.freq) : smoother.current.push(0);
    if (f > 0) {
      const d = describeFrequency(f, a4Ref.current);
      const exact = d.midi + d.cents / 100;
      const r: LiveReading = { ...d, exact, clarity: res.clarity, rms: res.rms, t: Date.now() };
      setReading(r);
      onReadingRef.current?.(r);
    } else {
      setReading(null);
      onReadingRef.current?.(null);
    }
  }, []);

  const { stream } = useAudioStream({ sampleRate: 48000, channels: 1, encoding: 'float32', onBuffer: handleBuffer });

  const start = useCallback(async () => {
    setError(null);
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        setError('Microphone access is needed to hear you sing. Enable it in Settings.');
        return false;
      }
      await setRecordingEnabled(true);
      windowRef.current = null;
      await stream.start();
      setListening(true);
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the microphone.');
      return false;
    }
  }, [stream]);

  const stop = useCallback(() => {
    try {
      stream.stop();
    } catch {}
    void setRecordingEnabled(false);
    setListening(false);
    setReading(null);
    setLevel(0);
  }, [stream]);

  useEffect(() => () => {
    try {
      stream.stop();
    } catch {}
    void setRecordingEnabled(false);
  }, [stream]);

  return { reading, level, listening, error, start, stop };
}
