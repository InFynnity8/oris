/**
 * Three-part gospel voicing (Soprano / Alto / Tenor) with simple voice
 * leading: each chord is voiced in close position, choosing the inversion
 * whose notes move least from the previous chord.
 */
import { nashvilleChords, noteName, CHORD_QUALITIES } from './music';

export type Part = 'soprano' | 'alto' | 'tenor';
export const PARTS: Part[] = ['soprano', 'alto', 'tenor'];

export const PROGRESSIONS = [
  { id: '1451', name: '1 – 4 – 5 – 1', style: 'Classic hymn / praise', numbers: [1, 4, 5, 1] },
  { id: '1625', name: '1 – 6 – 2 – 5', style: 'Gospel turnaround', numbers: [1, 6, 2, 5] },
  { id: '251', name: '2 – 5 – 1 – 1', style: 'Jazz-gospel resolution', numbers: [2, 5, 1, 1] },
  { id: '4536', name: '4 – 5 – 3 – 6', style: 'The gospel "4-5-3-6"', numbers: [4, 5, 3, 6] },
  { id: '6415', name: '6 – 4 – 1 – 5', style: 'Contemporary worship', numbers: [6, 4, 1, 5] },
  { id: '14vamp', name: '1 – 4 vamp', style: 'Praise-break vamp', numbers: [1, 4, 1, 4] },
] as const;

export type Voicing = { label: string; number: number; bass: number; soprano: number; alto: number; tenor: number };

/** Candidate close-position voicings of a triad with the top note between lo..hi. */
function candidates(pcs: number[], lo: number, hi: number): number[][] {
  const out: number[][] = [];
  for (let top = lo; top <= hi; top++) {
    if (!pcs.includes(((top % 12) + 12) % 12)) continue;
    // build downward: next lower chord tones
    const v = [top];
    let cur = top;
    while (v.length < 3) {
      cur--;
      if (pcs.includes(((cur % 12) + 12) % 12)) v.push(cur);
    }
    out.push(v); // [S, A, T]
  }
  return out;
}

export function voiceProgression(keyRoot: number, numbers: readonly number[]): Voicing[] {
  const chart = nashvilleChords(keyRoot % 12);
  let prev: number[] | null = null;
  return numbers.map((n) => {
    const ch = chart[n - 1];
    const pcs = CHORD_QUALITIES[ch.quality].intervals.map((i) => (ch.root + i) % 12);
    const cands = candidates(pcs, 64, 76); // soprano top roughly E4..E5
    let best = cands[0];
    if (prev) {
      let bestCost = Infinity;
      for (const cand of cands) {
        const cost = cand.reduce((a, m, i) => a + Math.abs(m - prev![i]), 0);
        if (cost < bestCost) {
          bestCost = cost;
          best = cand;
        }
      }
    } else {
      // start near the middle of the soprano window
      best = cands.reduce((a, b) => (Math.abs(b[0] - 69) < Math.abs(a[0] - 69) ? b : a));
    }
    prev = best;
    const bassPc = ch.root % 12;
    const bass = 36 + bassPc;
    return {
      label: `${noteName(ch.root, true)}${CHORD_QUALITIES[ch.quality].symbol}`,
      number: n,
      bass,
      soprano: best[0],
      alto: best[1],
      tenor: best[2], // close stack: gospel tenors sing high, right under the altos
    };
  });
}
