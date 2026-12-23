import { labelToMidi } from '@/lib/music';

export type VoiceTypeId = 'soprano' | 'mezzo' | 'contralto' | 'tenor' | 'baritone' | 'bass';

export type VoiceType = {
  id: VoiceTypeId;
  name: string;
  /** Typical comfortable singing range (approximate, contemporary/choral). */
  low: number;
  high: number;
  /** Where the voice lives most comfortably. */
  tessitura: [number, number];
  /** Approximate register transition areas, in words. */
  passaggio: string;
  /**
   * First (primo) and second (secondo) passaggio for the most common subtype, after
   * Richard Miller: The Structure of Singing (1986), Training Tenor Voices (1993) and
   * Securing Baritone, Bass-Baritone, and Bass Voices (2008). Teaching reference points;
   * individual voices vary.
   */
  primo: number;
  secondo: number;
  /** How the passaggi shift across subtypes of this voice type. */
  passaggioVariants?: string;
  /** Warm-up root note window: patterns start at `warmupStart` and climb to `warmupEnd`. */
  warmupStart: number;
  warmupEnd: number;
  description: string;
  choirPart: string;
  gospelRole: string;
  /** Gospel & worship voices commonly cited in this category — for listening study. */
  listenTo: string[];
  color: string;
};

const m = labelToMidi;

export const VOICE_TYPES: VoiceType[] = [
  {
    id: 'soprano',
    name: 'Soprano',
    low: m('C4'),
    high: m('C6'),
    tessitura: [m('G4'), m('G5')],
    passaggio: 'primo around E♭4, secondo around F♯5',
    primo: m('Eb4'),
    secondo: m('F#5'),
    warmupStart: m('C4'),
    warmupEnd: m('F5'),
    description:
      'The highest female voice type. Bright, ringing and agile at the top. Sopranos carry the melody in many choir arrangements and often take soaring descants over the vamp.',
    choirPart: 'Soprano (S) — top line, often melody or descant',
    gospelRole: 'Lead on high-energy praise songs, descants, top note of the 3-part stack.',
    listenTo: ['Karen Clark Sheard', 'Dorinda Clark-Cole', 'Sheri Jones-Moffett', 'Kierra Sheard'],
    color: '#F2B01E',
  },
  {
    id: 'mezzo',
    name: 'Mezzo-Soprano',
    low: m('A3'),
    high: m('A5'),
    tessitura: [m('E4'), m('E5')],
    passaggio: 'primo around E4–F4, secondo around E5–F5',
    primo: m('E4'),
    secondo: m('E5'),
    passaggioVariants: 'Some mezzos shift nearer F4 and F5.',
    warmupStart: m('A3'),
    warmupEnd: m('D5'),
    description:
      'The middle female voice — richer and darker than a soprano with a strong, colourful mid-range. Many contemporary gospel and worship leaders sit here.',
    choirPart: 'Soprano 2 / Alto 1',
    gospelRole: 'Lead vocalist on most contemporary gospel; middle voice of the stack.',
    listenTo: ['Tasha Cobbs Leonard', 'CeCe Winans', 'Yolanda Adams', 'Diana Hamilton'],
    color: '#E89A2C',
  },
  {
    id: 'contralto',
    name: 'Contralto (Alto)',
    low: m('F3'),
    high: m('F5'),
    tessitura: [m('C4'), m('C5')],
    passaggio: 'primo around G4–A♭4, secondo around D5',
    primo: m('G4'),
    secondo: m('D5'),
    passaggioVariants: 'Contraltos carry chest voice higher than sopranos; the primo can sit at A♭4.',
    warmupStart: m('F3'),
    warmupEnd: m('A4'),
    description:
      'The lowest female voice: warm, dark and weighty. True contraltos are rare and prized — the alto section is the heartbeat of the gospel choir sound.',
    choirPart: 'Alto (A) — the inner harmony that defines the gospel chord',
    gospelRole: 'Alto line in the stack; powerful low-register leads.',
    listenTo: ['Shirley Caesar', 'Mahalia Jackson', 'Le\'Andria Johnson', 'Vickie Winans'],
    color: '#C67D23',
  },
  {
    id: 'tenor',
    name: 'Tenor',
    low: m('C3'),
    high: m('C5'),
    tessitura: [m('G3'), m('G4')],
    passaggio: 'primo around D4, secondo around G4 (lyric tenor)',
    primo: m('D4'),
    secondo: m('G4'),
    passaggioVariants: 'Light (leggiero) tenors: E♭4 and A♭4. Heavier (spinto, dramatic) tenors: C♯4–C4 and F♯4–F4.',
    warmupStart: m('C3'),
    warmupEnd: m('F4'),
    description:
      'The highest common male voice. In gospel, the tenor section is famous for singing high, bright and loud — often in the same range as the altos.',
    choirPart: 'Tenor (T) — in gospel, frequently the top of the male sound',
    gospelRole: 'Lead on many male-fronted songs; tenor line in 3-part gospel harmony.',
    listenTo: ['Marvin Sapp', 'Brian Courtney Wilson', 'Jonathan McReynolds', 'Nathaniel Bassey'],
    color: '#D4A017',
  },
  {
    id: 'baritone',
    name: 'Baritone',
    low: m('A2'),
    high: m('A4'),
    tessitura: [m('D3'), m('D4')],
    passaggio: 'primo around B3, secondo around E4 (lyric baritone)',
    primo: m('B3'),
    secondo: m('E4'),
    passaggioVariants: 'Dramatic (Verdi) baritones: B♭3 and E♭4.',
    warmupStart: m('A2'),
    warmupEnd: m('D4'),
    description:
      'The most common male voice: full and resonant in the middle, with a strong lower range. Baritones often develop an impressive mix to reach tenor territory.',
    choirPart: 'Baritone / Tenor 2 or Bass 1',
    gospelRole: 'Rich lead tone on ballads and worship; flexible choir placement.',
    listenTo: ['Fred Hammond', 'Donnie McClurkin', 'Smokie Norful', 'Joe Mettle'],
    color: '#A86B1F',
  },
  {
    id: 'bass',
    name: 'Bass',
    low: m('E2'),
    high: m('E4'),
    tessitura: [m('A2'), m('A3')],
    passaggio: 'primo around A♭3, secondo around D♭4 (lyric bass)',
    primo: m('Ab3'),
    secondo: m('Db4'),
    passaggioVariants: 'Bass-baritones: A3 and D4. Basso profondo: G3 and C4.',
    warmupStart: m('E2'),
    warmupEnd: m('A3'),
    description:
      'The lowest voice type. Deep, dark and grounding. In quartet and traditional gospel the bass provides the foundation the whole harmony sits on.',
    choirPart: 'Bass (B) — the foundation',
    gospelRole: 'Foundation of quartet and SATB arrangements; low unison lines.',
    listenTo: ['Traditional quartet bass singers (e.g. The Blind Boys of Alabama)', 'Classic SATB choir bass sections'],
    color: '#7A5418',
  },
];

export const voiceTypeById = (id: VoiceTypeId | null | undefined) => VOICE_TYPES.find((v) => v.id === id);

/**
 * Ranks voice types for a measured range. Scoring rewards overlap with the
 * type's range and penalises distance between both extremes — the lowest
 * note is weighted higher because it's less affected by training.
 */
export function classifyRange(low: number, high: number): { type: VoiceType; score: number }[] {
  return VOICE_TYPES.map((t) => {
    const overlap = Math.max(0, Math.min(high, t.high) - Math.max(low, t.low));
    const span = Math.max(1, t.high - t.low);
    const dist = 1.4 * Math.abs(low - t.low) + Math.abs(high - t.high);
    return { type: t, score: (overlap / span) * 20 - dist };
  }).sort((a, b) => b.score - a.score);
}
