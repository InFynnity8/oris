/**
 * Offline synthesizer: renders note/click events into 16-bit mono PCM and
 * wraps it in a WAV container. Rendering ahead of time (instead of firing
 * sounds from JS timers) gives sample-accurate rhythm for the metronome and
 * warm-up patterns, with zero native dependencies beyond the audio player.
 *
 * Timbre is wavetable-based: a single period of a harmonic-rich waveform is
 * precomputed, so each output sample costs one table lookup + envelope.
 */
import { midiToFreq } from './music';

export const SAMPLE_RATE = 22050;

export type Voice = 'piano' | 'pad' | 'clickHigh' | 'clickMid' | 'clickLow';

export type SynthEvent = {
  /** Start time in seconds. */
  time: number;
  /** MIDI note. Ignored for clicks. */
  midi?: number;
  /** Seconds. */
  duration: number;
  velocity?: number; // 0..1
  voice: Voice;
};

const TABLE_SIZE = 2048;

function makeTable(harmonics: number[]): Float32Array {
  const t = new Float32Array(TABLE_SIZE);
  let peak = 0;
  for (let i = 0; i < TABLE_SIZE; i++) {
    const ph = (i / TABLE_SIZE) * Math.PI * 2;
    let v = 0;
    for (let h = 0; h < harmonics.length; h++) v += harmonics[h] * Math.sin(ph * (h + 1));
    t[i] = v;
    peak = Math.max(peak, Math.abs(v));
  }
  for (let i = 0; i < TABLE_SIZE; i++) t[i] /= peak;
  return t;
}

// Warm electric-grand-like spectrum and a soft organ-pad spectrum.
const PIANO_TABLE = makeTable([1, 0.55, 0.3, 0.18, 0.1, 0.06, 0.035, 0.02]);
const PAD_TABLE = makeTable([1, 0.3, 0.45, 0.08, 0.15, 0.03, 0.05]);

function renderTone(out: Float32Array, ev: SynthEvent, table: Float32Array, sr: number) {
  const freq = midiToFreq(ev.midi ?? 69);
  const vel = ev.velocity ?? 0.8;
  const start = Math.floor(ev.time * sr);
  const isPiano = ev.voice === 'piano';
  const release = isPiano ? 0.08 : 0.25;
  const total = Math.floor((ev.duration + release) * sr);
  const attack = Math.floor((isPiano ? 0.004 : 0.06) * sr);
  const sustainEnd = Math.floor(ev.duration * sr);
  // Higher notes decay faster, like real strings.
  const decayRate = isPiano ? 1.6 + (freq / 1000) * 2.5 : 0.15;
  const inc = (freq * TABLE_SIZE) / sr;
  // Two slightly detuned oscillators give the tone body ("chorus").
  const inc2 = inc * 1.0015;
  let ph = 0;
  let ph2 = TABLE_SIZE * 0.25;
  const gain = vel * (isPiano ? 0.32 : 0.22);

  for (let i = 0; i < total; i++) {
    const idx = start + i;
    if (idx >= out.length) break;
    if (idx < 0) continue;
    let env: number;
    if (i < attack) env = i / attack;
    else env = Math.exp((-decayRate * (i - attack)) / sr);
    if (i > sustainEnd) env *= Math.max(0, 1 - (i - sustainEnd) / (release * sr));
    const s = table[ph | 0] + 0.6 * table[ph2 | 0];
    out[idx] += s * env * gain;
    ph += inc;
    if (ph >= TABLE_SIZE) ph -= TABLE_SIZE;
    ph2 += inc2;
    if (ph2 >= TABLE_SIZE) ph2 -= TABLE_SIZE;
  }
}

function renderClick(out: Float32Array, ev: SynthEvent, sr: number) {
  const freq = ev.voice === 'clickHigh' ? 2000 : ev.voice === 'clickMid' ? 1400 : 1000;
  const vel = ev.velocity ?? 1;
  const start = Math.floor(ev.time * sr);
  const len = Math.floor(0.035 * sr);
  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx >= out.length) break;
    const t = i / sr;
    const env = Math.exp(-t * 140) * Math.min(1, i / 8);
    out[idx] += Math.sin(2 * Math.PI * freq * t) * env * 0.9 * vel;
  }
}

/** Renders events to a float buffer of exactly `length` seconds (or auto length). */
export function renderEvents(events: SynthEvent[], length?: number, sr = SAMPLE_RATE): Float32Array {
  const end = length ?? Math.max(0.1, ...events.map((e) => e.time + e.duration + 0.4));
  const out = new Float32Array(Math.ceil(end * sr));
  for (const ev of events) {
    if (ev.voice === 'piano') renderTone(out, ev, PIANO_TABLE, sr);
    else if (ev.voice === 'pad') renderTone(out, ev, PAD_TABLE, sr);
    else renderClick(out, ev, sr);
  }
  return out;
}

/** Soft-clips float samples and encodes a 16-bit PCM mono WAV file. */
export function encodeWav(samples: Float32Array, sr = SAMPLE_RATE): Uint8Array {
  const dataBytes = samples.length * 2;
  const buf = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + dataBytes, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, dataBytes, true);
  let o = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.tanh(samples[i] * 1.1); // gentle limiter
    v.setInt16(o, Math.max(-32767, Math.min(32767, Math.round(s * 32767))), true);
    o += 2;
  }
  return new Uint8Array(buf);
}

/* ------------------------------------------------------------------ */
/* Event builders                                                      */
/* ------------------------------------------------------------------ */

export type Subdivision = 1 | 2 | 3 | 4;

export type MetronomeConfig = {
  bpm: number;
  beatsPerBar: number;
  subdivision: Subdivision;
  /** 'downbeat' accents beat 1; 'backbeat' accents 2 & 4 (gospel/R&B feel). */
  accent: 'downbeat' | 'backbeat' | 'none';
};

/** One bar of metronome clicks; loop it for continuous playback. */
export function metronomeBar(cfg: MetronomeConfig): { events: SynthEvent[]; length: number } {
  const beat = 60 / cfg.bpm;
  const events: SynthEvent[] = [];
  for (let b = 0; b < cfg.beatsPerBar; b++) {
    const accented =
      cfg.accent === 'downbeat' ? b === 0 : cfg.accent === 'backbeat' ? b % 2 === 1 : false;
    events.push({ time: b * beat, duration: 0.04, voice: accented ? 'clickHigh' : 'clickMid', velocity: accented ? 1 : 0.75 });
    for (let s = 1; s < cfg.subdivision; s++) {
      events.push({ time: b * beat + (s * beat) / cfg.subdivision, duration: 0.04, voice: 'clickLow', velocity: 0.4 });
    }
  }
  return { events, length: beat * cfg.beatsPerBar };
}

/**
 * A warm-up repetition: a short chord cue on the root, then the melodic
 * pattern (semitone offsets from root), each note `noteDur` seconds.
 */
export function warmupRep(root: number, pattern: number[], noteDur: number, withCue = true): SynthEvent[] {
  const events: SynthEvent[] = [];
  let t = 0;
  if (withCue) {
    for (const iv of [0, 4, 7]) events.push({ time: 0, midi: root + iv - 12, duration: 0.7, voice: 'piano', velocity: 0.55 });
    t = 0.9;
  }
  pattern.forEach((p, i) => {
    events.push({ time: t + i * noteDur, midi: root + p, duration: noteDur * 0.95, voice: 'piano', velocity: 0.8 });
  });
  events.push({ time: t, midi: root - 12, duration: pattern.length * noteDur, voice: 'pad', velocity: 0.35 });
  return events;
}

export function noteEvents(midis: number[], opts: { duration?: number; gap?: number; together?: boolean; voice?: Voice } = {}): SynthEvent[] {
  const { duration = 1, gap = 0.15, together = false, voice = 'piano' } = opts;
  return midis.map((m, i) => ({ time: together ? 0 : i * (duration + gap), midi: m, duration, voice, velocity: together ? 0.6 : 0.8 }));
}

/**
 * A full warm-up exercise: for each root, a chord cue, the pattern, then a
 * breath gap. Returns rep start times so the UI can follow along.
 */
export function buildWarmupTrack(roots: number[], pattern: number[], noteDur: number, tempoScale = 1) {
  const dur = noteDur / tempoScale;
  const events: SynthEvent[] = [];
  const repStarts: number[] = [];
  let t = 0;
  for (const root of roots) {
    repStarts.push(t);
    for (const ev of warmupRep(root, pattern, dur)) events.push({ ...ev, time: ev.time + t });
    t += 0.9 + pattern.length * dur + Math.max(0.7, dur * 1.5);
  }
  return { events, repStarts, length: t + 0.3 };
}
