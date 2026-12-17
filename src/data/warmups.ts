import type { Level } from './types';
import type { VoiceType } from './voice-types';

export type WarmupCategory = 'Breath' | 'Resonance' | 'Range' | 'Agility' | 'Riffs' | 'Cool-down';

export type Warmup = {
  id: string;
  name: string;
  syllable: string;
  category: WarmupCategory;
  level: Level;
  goal: string;
  howTo: string[];
  /** Semitone offsets from the root note. */
  pattern: number[];
  /** Seconds per note. */
  noteDur: number;
  /** Shifts the root window down (e.g. for wide patterns). */
  lowerBy?: number;
};

export const WARMUPS: Warmup[] = [
  {
    id: 'lip-trill-5',
    name: 'Lip Trill 5-Tone Scale',
    syllable: 'brrr (lip trill)',
    category: 'Breath',
    level: 'beginner',
    goal: 'Balances breath pressure and fold closure with almost no strain — the safest first exercise of the day.',
    howTo: [
      'Relax your lips and blow so they flutter like a motorboat. Lightly press your cheeks with your fingertips if they won\'t buzz.',
      'Keep the trill going while you sing 1-2-3-4-5-4-3-2-1.',
      'If the trill stops, you are pushing too much air or tensing the lips — back off.',
    ],
    pattern: [0, 2, 4, 5, 7, 5, 4, 2, 0],
    noteDur: 0.34,
  },
  {
    id: 'hum-3',
    name: 'Humming Slides',
    syllable: 'mmm',
    category: 'Resonance',
    level: 'beginner',
    goal: 'Wakes up forward resonance ("the mask"). You should feel buzzing on the lips and nose.',
    howTo: ['Lips gently closed, teeth apart, tongue relaxed.', 'Hum 1-2-3-2-1, smooth and connected.', 'Aim for buzz, not volume.'],
    pattern: [0, 2, 4, 2, 0],
    noteDur: 0.5,
  },
  {
    id: 'ng-siren',
    name: '"NG" Octave Siren',
    syllable: 'ng (as in "sing")',
    category: 'Range',
    level: 'beginner',
    goal: 'Connects chest and head voice through the break without flipping.',
    howTo: [
      'Hold the "ng" sound with the back of the tongue touching the soft palate.',
      'Glide smoothly from the low note to the octave and back like a siren.',
      'Keep it light at the top — let it thin out rather than pushing.',
    ],
    pattern: [0, 12, 0],
    noteDur: 0.9,
  },
  {
    id: 'staccato-ha',
    name: 'Staccato "Ha" Arpeggio',
    syllable: 'ha',
    category: 'Breath',
    level: 'beginner',
    goal: 'Engages the abdominal support muscles and trains clean onsets.',
    howTo: [
      'Hand on your belly. Each "ha" should give a small inward pulse.',
      'Sing short, bouncy notes on 1-3-5-3-1.',
      'Release fully between notes — no throat squeeze.',
    ],
    pattern: [0, 4, 7, 4, 0],
    noteDur: 0.3,
  },
  {
    id: 'nay-arpeggio',
    name: '"Nay" Octave Arpeggio',
    syllable: 'nay (bratty)',
    category: 'Range',
    level: 'intermediate',
    goal: 'Builds a connected mix — the core sound of contemporary gospel leads.',
    howTo: [
      'Use a slightly bratty, nasal "nay" — like a child teasing.',
      'Sing 1-3-5-8-5-3-1. Keep the same "nay" quality at the top.',
      'Once comfortable, change to "nah" without losing the connection.',
    ],
    pattern: [0, 4, 7, 12, 7, 4, 0],
    noteDur: 0.32,
  },
  {
    id: 'mum-octave-repeat',
    name: '"Mum" Octave Repeats',
    syllable: 'mum',
    category: 'Resonance',
    level: 'intermediate',
    goal: 'Keeps the larynx stable and sound forward while leaping to the octave.',
    howTo: ['Jump 1-8-8-8-1 on "mum".', 'The top notes should feel like the same voice, not a new one.', 'Keep jaw loose and chin level.'],
    pattern: [0, 12, 12, 12, 0],
    noteDur: 0.38,
  },
  {
    id: 'nine-tone',
    name: '1.5 Octave Scale',
    syllable: 'ah / oo',
    category: 'Range',
    level: 'advanced',
    goal: 'Extends range and trains vowel modification through the upper passaggio.',
    howTo: [
      'Sing 1-3-5-8-10-8-5-3-1 on "ah".',
      'Narrow the vowel slightly toward "uh" as you climb past your break.',
      'Stop the root climb when it gets strained — range grows with time.',
    ],
    pattern: [0, 4, 7, 12, 16, 12, 7, 4, 0],
    noteDur: 0.3,
    lowerBy: 3,
  },
  {
    id: 'penta-run',
    name: 'Pentatonic Run Drill',
    syllable: 'ah / oh',
    category: 'Riffs',
    level: 'intermediate',
    goal: 'The building block of most gospel runs: a descending major-pentatonic line.',
    howTo: [
      'Sing 8-6-5-3-2-1 (the major pentatonic, top down).',
      'Start slowly with each note clearly separate, then let it flow.',
      'Every note must be in tune — speed is the last thing you add.',
    ],
    pattern: [12, 9, 7, 4, 2, 0],
    noteDur: 0.22,
    lowerBy: 2,
  },
  {
    id: 'gospel-turn',
    name: 'Gospel Turn',
    syllable: 'yeah',
    category: 'Riffs',
    level: 'advanced',
    goal: 'A classic ornament: circling around the 5th and landing on the root, with a blue note.',
    howTo: [
      'Pattern: 5-6-5-3-♭3-2-1. The ♭3 is the "blue" note that gives gospel its flavour.',
      'Accent the first note, then let the rest cascade.',
      'Practise at 50% speed until every pitch is clean.',
    ],
    pattern: [7, 9, 7, 4, 3, 2, 0],
    noteDur: 0.18,
  },
  {
    id: 'blues-run',
    name: 'Blues Scale Run',
    syllable: 'oh',
    category: 'Riffs',
    level: 'pro',
    goal: 'Full minor-blues descent — the gritty run heard in vamps and shout choruses.',
    howTo: [
      'Pattern: 8-♭7-5-♭5-4-♭3-1 (minor blues, descending).',
      'Lean into the ♭5 briefly — it is a passing tension, not a destination.',
      'Combine with the turn: run down, then turn back up to the 3rd.',
    ],
    pattern: [12, 10, 7, 6, 5, 3, 0],
    noteDur: 0.17,
    lowerBy: 2,
  },
  {
    id: 'messa-di-voce',
    name: 'Messa di Voce (Swell)',
    syllable: 'ah',
    category: 'Breath',
    level: 'advanced',
    goal: 'Dynamic control: grow from soft to strong and back on one sustained note.',
    howTo: [
      'Hold each note for the full length: start pianissimo, swell to forte, return to pianissimo.',
      'Pitch must stay steady as the volume changes — watch it on the Tuner.',
    ],
    pattern: [0],
    noteDur: 4,
  },
  {
    id: 'cool-down-sigh',
    name: 'Descending Sigh',
    syllable: 'hoo',
    category: 'Cool-down',
    level: 'beginner',
    goal: 'Releases tension after hard singing and returns the voice to speech.',
    howTo: ['Gently sigh from 5 down to 1 on a breathy "hoo".', 'Low volume. Yawn-like openness.', 'Finish with a few relaxed spoken "mm-hmm"s.'],
    pattern: [7, 4, 2, 0],
    noteDur: 0.55,
  },
];

export const warmupById = (id: string) => WARMUPS.find((w) => w.id === id);

/**
 * Builds the ascending-then-descending sequence of root notes for an
 * exercise, fitted to a voice type: the top of the pattern never exceeds the
 * voice type's high note, mirroring how a coach moves a warm-up by semitones.
 */
export function warmupRoots(w: Warmup, vt: Pick<VoiceType, 'warmupStart' | 'warmupEnd' | 'high'>, maxReps = 10): number[] {
  const span = Math.max(...w.pattern);
  const start = vt.warmupStart - (w.lowerBy ?? 0);
  const ceiling = Math.min(vt.warmupEnd, vt.high - span + 2);
  const up: number[] = [];
  for (let r = start; r <= ceiling && up.length < maxReps; r++) up.push(r);
  if (up.length === 0) up.push(start);
  const down = up.slice(0, -1).reverse().filter((_, i) => i % 2 === 0); // quicker descent
  return [...up, ...down];
}

/** A balanced ~12-minute daily routine by level. */
export function dailyRoutine(level: Level): string[] {
  const base = ['lip-trill-5', 'hum-3', 'ng-siren', 'staccato-ha'];
  if (level === 'beginner') return [...base, 'cool-down-sigh'];
  if (level === 'intermediate') return [...base, 'nay-arpeggio', 'penta-run', 'cool-down-sigh'];
  if (level === 'advanced') return ['lip-trill-5', 'ng-siren', 'nay-arpeggio', 'nine-tone', 'penta-run', 'gospel-turn', 'cool-down-sigh'];
  return ['lip-trill-5', 'ng-siren', 'nay-arpeggio', 'nine-tone', 'messa-di-voce', 'gospel-turn', 'blues-run', 'cool-down-sigh'];
}
