/**
 * Core music-theory helpers. Everything here is pure and unit-tested.
 * Pitches are represented as MIDI note numbers (A4 = 69 = 440 Hz).
 */

export const NOTE_NAMES_SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'] as const;
export const NOTE_NAMES_FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'] as const;

export const A4_FREQ = 440;
export const A4_MIDI = 69;

export function midiToFreq(midi: number, a4 = A4_FREQ): number {
  return a4 * Math.pow(2, (midi - A4_MIDI) / 12);
}

/** Fractional MIDI value for a frequency. */
export function freqToMidi(freq: number, a4 = A4_FREQ): number {
  return A4_MIDI + 12 * Math.log2(freq / a4);
}

export function noteName(midi: number, flats = false): string {
  const names = flats ? NOTE_NAMES_FLAT : NOTE_NAMES_SHARP;
  return names[((Math.round(midi) % 12) + 12) % 12];
}

export function octaveOf(midi: number): number {
  return Math.floor(Math.round(midi) / 12) - 1;
}

/** e.g. 60 -> "C4" */
export function midiToLabel(midi: number, flats = false): string {
  return `${noteName(midi, flats)}${octaveOf(midi)}`;
}

/** Parses labels like "C4", "F#3", "Bb2", "C♯5". */
export function labelToMidi(label: string): number {
  const m = /^([A-Ga-g])([#♯b♭]?)(-?\d)$/.exec(label.trim());
  if (!m) throw new Error(`Invalid note label: ${label}`);
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let pc = base[m[1].toUpperCase()];
  if (m[2] === '#' || m[2] === '♯') pc += 1;
  if (m[2] === 'b' || m[2] === '♭') pc -= 1;
  return (parseInt(m[3], 10) + 1) * 12 + pc;
}

export type PitchReading = {
  midi: number; // nearest whole note
  cents: number; // -50..+50 deviation from nearest note
  freq: number;
  label: string;
};

export function describeFrequency(freq: number, a4 = A4_FREQ): PitchReading {
  const exact = freqToMidi(freq, a4);
  const midi = Math.round(exact);
  return { midi, cents: Math.round((exact - midi) * 100), freq, label: midiToLabel(midi) };
}

export const isBlackKey = (midi: number) => [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);

/* ------------------------------------------------------------------ */
/* Intervals & chords                                                  */
/* ------------------------------------------------------------------ */

export const INTERVALS = [
  { semitones: 0, short: 'P1', name: 'Unison' },
  { semitones: 1, short: 'm2', name: 'Minor 2nd' },
  { semitones: 2, short: 'M2', name: 'Major 2nd' },
  { semitones: 3, short: 'm3', name: 'Minor 3rd' },
  { semitones: 4, short: 'M3', name: 'Major 3rd' },
  { semitones: 5, short: 'P4', name: 'Perfect 4th' },
  { semitones: 6, short: 'TT', name: 'Tritone' },
  { semitones: 7, short: 'P5', name: 'Perfect 5th' },
  { semitones: 8, short: 'm6', name: 'Minor 6th' },
  { semitones: 9, short: 'M6', name: 'Major 6th' },
  { semitones: 10, short: 'm7', name: 'Minor 7th' },
  { semitones: 11, short: 'M7', name: 'Major 7th' },
  { semitones: 12, short: 'P8', name: 'Octave' },
] as const;

export const CHORD_QUALITIES = {
  major: { name: 'Major', symbol: '', intervals: [0, 4, 7] },
  minor: { name: 'Minor', symbol: 'm', intervals: [0, 3, 7] },
  diminished: { name: 'Diminished', symbol: '°', intervals: [0, 3, 6] },
  augmented: { name: 'Augmented', symbol: '+', intervals: [0, 4, 8] },
  sus4: { name: 'Sus 4', symbol: 'sus4', intervals: [0, 5, 7] },
  dom7: { name: 'Dominant 7', symbol: '7', intervals: [0, 4, 7, 10] },
  maj7: { name: 'Major 7', symbol: 'maj7', intervals: [0, 4, 7, 11] },
  min7: { name: 'Minor 7', symbol: 'm7', intervals: [0, 3, 7, 10] },
  min9: { name: 'Minor 9', symbol: 'm9', intervals: [0, 3, 7, 10, 14] },
} as const;
export type ChordQuality = keyof typeof CHORD_QUALITIES;

export function buildChord(root: number, quality: ChordQuality): number[] {
  return CHORD_QUALITIES[quality].intervals.map((i) => root + i);
}

/* ------------------------------------------------------------------ */
/* Scales                                                              */
/* ------------------------------------------------------------------ */

export const SCALES = {
  major: { name: 'Major (Ionian)', steps: [0, 2, 4, 5, 7, 9, 11] },
  naturalMinor: { name: 'Natural Minor', steps: [0, 2, 3, 5, 7, 8, 10] },
  majorPentatonic: { name: 'Major Pentatonic', steps: [0, 2, 4, 7, 9] },
  minorPentatonic: { name: 'Minor Pentatonic', steps: [0, 3, 5, 7, 10] },
  blues: { name: 'Blues', steps: [0, 3, 5, 6, 7, 10] },
  gospelMajorBlues: { name: 'Major Blues (gospel)', steps: [0, 2, 3, 4, 7, 9] },
  dorian: { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10] },
  mixolydian: { name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10] },
} as const;
export type ScaleId = keyof typeof SCALES;

/** Returns the notes of a scale from `root` spanning `octaves` (inclusive top root). */
export function buildScale(root: number, scale: ScaleId, octaves = 1): number[] {
  const steps = SCALES[scale].steps;
  const out: number[] = [];
  for (let o = 0; o < octaves; o++) for (const s of steps) out.push(root + 12 * o + s);
  out.push(root + 12 * octaves);
  return out;
}

/** Major-scale degree (1-based, may exceed 7) to semitone offset. Used by warm-up patterns. */
export function degreeToSemitones(degree: number): number {
  const steps = SCALES.major.steps;
  const d = degree - 1;
  const oct = Math.floor(d / 7);
  return steps[((d % 7) + 7) % 7] + 12 * oct;
}

/** Solfège syllables (movable do) for the major scale. */
export const SOLFEGE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti'] as const;

/** Nashville number chord chart for a major key — the gospel musician's lingua franca. */
export function nashvilleChords(keyRoot: number) {
  const qualities: ChordQuality[] = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
  return SCALES.major.steps.map((step, i) => ({
    number: i + 1,
    root: keyRoot + step,
    quality: qualities[i],
    label: `${noteName(keyRoot + step, true)}${CHORD_QUALITIES[qualities[i]].symbol}`,
  }));
}
