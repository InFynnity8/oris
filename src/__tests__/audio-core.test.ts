import { buildChord, buildScale, degreeToSemitones, describeFrequency, freqToMidi, labelToMidi, midiToFreq, midiToLabel, nashvilleChords } from '@/lib/music';
import { AnalysisWindow, detectPitch, PitchSmoother, toMonoFloat } from '@/lib/pitch';
import { buildWarmupTrack, encodeWav, metronomeBar, renderEvents, SAMPLE_RATE } from '@/lib/synth';

function sine(freq: number, sr: number, seconds: number, harmonics = [1]) {
  const n = Math.floor(sr * seconds);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0;
    harmonics.forEach((a, h) => (v += a * Math.sin((2 * Math.PI * freq * (h + 1) * i) / sr)));
    out[i] = 0.4 * v;
  }
  return out;
}

const cents = (a: number, b: number) => 1200 * Math.log2(a / b);

describe('music theory', () => {
  it('converts between MIDI, labels and frequency', () => {
    expect(midiToFreq(69)).toBeCloseTo(440);
    expect(midiToFreq(60)).toBeCloseTo(261.63, 1);
    expect(freqToMidi(440)).toBeCloseTo(69);
    expect(midiToLabel(60)).toBe('C4');
    expect(midiToLabel(61)).toBe('C♯4');
    expect(midiToLabel(61, true)).toBe('D♭4');
    expect(labelToMidi('C4')).toBe(60);
    expect(labelToMidi('Bb2')).toBe(46);
    expect(labelToMidi('F#3')).toBe(54);
    expect(() => labelToMidi('H9')).toThrow();
  });

  it('reports cents deviation from the nearest note', () => {
    const r = describeFrequency(midiToFreq(69.2));
    expect(r.label).toBe('A4');
    expect(r.cents).toBe(20);
    expect(describeFrequency(442, 442).cents).toBe(0); // calibrated A4
  });

  it('builds scales, chords and the Nashville chart', () => {
    expect(buildScale(60, 'major')).toEqual([60, 62, 64, 65, 67, 69, 71, 72]);
    expect(buildScale(60, 'majorPentatonic')).toEqual([60, 62, 64, 67, 69, 72]);
    expect(buildChord(57, 'minor')).toEqual([57, 60, 64]);
    expect(degreeToSemitones(8)).toBe(12);
    expect(degreeToSemitones(10)).toBe(16);
    expect(nashvilleChords(8).map((c) => c.label)).toEqual(['A♭', 'B♭m', 'Cm', 'D♭', 'E♭', 'Fm', 'G°']);
  });
});

describe('pitch detection (YIN)', () => {
  const sr = 48000;
  it.each([82.41, 110, 196, 261.63, 440, 659.25, 987.77])('detects %f Hz within 5 cents', (f) => {
    const res = detectPitch(sine(f, sr, 0.064), { sampleRate: sr });
    expect(res.freq).toBeGreaterThan(0);
    expect(Math.abs(cents(res.freq, f))).toBeLessThan(5);
    expect(res.clarity).toBeGreaterThan(0.85);
  });

  it('handles a harmonic-rich, voice-like tone without octave errors', () => {
    const f = 220;
    const res = detectPitch(sine(f, sr, 0.064, [0.6, 1, 0.7, 0.4, 0.2]), { sampleRate: sr });
    expect(Math.abs(cents(res.freq, f))).toBeLessThan(10);
  });

  it('returns unvoiced for silence and noise', () => {
    expect(detectPitch(new Float32Array(3072), { sampleRate: sr }).freq).toBe(0);
    let seed = 1234567; // LCG white noise, deterministic
    const noise = new Float32Array(3072).map(() => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648 - 0.5) * 0.6);
    expect(detectPitch(noise, { sampleRate: sr }).clarity).toBeLessThan(0.85);
  });

  it('windows arbitrary chunk sizes and smooths glitches', () => {
    const w = new AnalysisWindow(1000, 500);
    expect(w.push(new Float32Array(400))).toBeNull();
    expect(w.push(new Float32Array(700))).not.toBeNull();
    const s = new PitchSmoother(5);
    [220, 221, 440, 219, 220].forEach((v) => s.push(v));
    expect(s.push(220)).toBeCloseTo(220, 0);
  });

  it('converts int16 stereo PCM to mono floats', () => {
    const pcm = new Int16Array([16384, -16384, 32767, 32767]);
    const mono = toMonoFloat(pcm.buffer, 2, 'int16');
    expect(mono.length).toBe(2);
    expect(mono[0]).toBeCloseTo(0);
    expect(mono[1]).toBeCloseTo(1, 2);
  });
});

describe('synth', () => {
  it('encodes a valid 16-bit mono WAV', () => {
    const wav = encodeWav(renderEvents([{ time: 0, midi: 69, duration: 0.2, voice: 'piano' }], 0.5));
    const text = (o: number) => String.fromCharCode(...wav.slice(o, o + 4));
    const v = new DataView(wav.buffer);
    expect(text(0)).toBe('RIFF');
    expect(text(8)).toBe('WAVE');
    expect(v.getUint32(24, true)).toBe(SAMPLE_RATE);
    expect(v.getUint16(34, true)).toBe(16);
    expect(v.getUint32(40, true)).toBe(Math.ceil(0.5 * SAMPLE_RATE) * 2);
    expect(wav.length).toBe(44 + Math.ceil(0.5 * SAMPLE_RATE) * 2);
  });

  it('renders a tone at the requested pitch', () => {
    const buf = renderEvents([{ time: 0, midi: 57, duration: 1, voice: 'piano' }], 1);
    const res = detectPitch(buf.slice(2000, 2000 + 1500), { sampleRate: SAMPLE_RATE });
    expect(Math.abs(cents(res.freq, 220))).toBeLessThan(10);
  });

  it('builds metronome bars with accents and subdivisions', () => {
    const bar = metronomeBar({ bpm: 120, beatsPerBar: 4, subdivision: 2, accent: 'backbeat' });
    expect(bar.length).toBeCloseTo(2);
    expect(bar.events).toHaveLength(8);
    const mains = bar.events.filter((e) => e.voice !== 'clickLow');
    expect(mains.map((e) => e.voice)).toEqual(['clickMid', 'clickHigh', 'clickMid', 'clickHigh']);
  });

  it('lays out warm-up reps sequentially', () => {
    const t = buildWarmupTrack([48, 49, 50], [0, 2, 4, 2, 0], 0.4);
    expect(t.repStarts).toHaveLength(3);
    expect(t.repStarts[1]).toBeGreaterThan(t.repStarts[0]);
    expect(t.length).toBeGreaterThan(t.repStarts[2]);
  });
});
