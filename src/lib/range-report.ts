import { VOICE_TYPES, type VoiceType } from '@/data/voice-types';
import { midiToFreq, midiToLabel } from '@/lib/music';
import { formatTestDate, ORIS_LINK } from '@/lib/range-share';

/** Spelling used in the voice-pedagogy literature: E♭4, A♭3, D♭4, B♭3 but F♯5. */
const SPELL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const passaggioLabel = (m: number) => SPELL[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CHART_MIN = 36; // C2
const CHART_MAX = 84; // C6
const pct = (midi: number) => Math.max(0, Math.min(100, ((midi - CHART_MIN) / (CHART_MAX - CHART_MIN)) * 100));

export type RangeReportInput = {
  name?: string;
  low: number;
  high: number;
  type: VoiceType;
  /** Second-closest voice type, when the result sits between two. */
  alsoFits?: VoiceType | null;
  testedAt?: string | null;
  a4?: number;
};

/**
 * A printable, one-page A4 report of a range-test result. Rendered to PDF by
 * expo-print on mobile and by the browser's print dialog on the web.
 */
export function rangeReportHtml(r: RangeReportInput): string {
  const { low, high, type } = r;
  const a4 = r.a4 ?? 440;
  const hz = (m: number) => `${midiToFreq(m, a4).toFixed(1)} Hz`;
  const semis = high - low;
  const date = formatTestDate(r.testedAt) ?? formatTestDate(new Date().toISOString());
  const who = r.name?.trim() ? esc(r.name.trim()) : 'Singer';

  const rows = VOICE_TYPES.map((v) => {
    const mine = v.id === type.id;
    return `<div class="row${mine ? ' mine' : ''}">
      <div class="lbl">${esc(v.name)}</div>
      <div class="track"><div class="band" style="left:${pct(v.low)}%;width:${pct(v.high) - pct(v.low)}%;background:${v.color}"></div></div>
    </div>`;
  }).join('');

  // The last label is right-aligned so "C6" isn't cut off at the chart's edge.
  const ticks = [36, 48, 60, 72, 84]
    .map((m, i, all) => `<span style="left:${pct(m)}%${i === all.length - 1 ? ';transform:translateX(-100%)' : ''}">${midiToLabel(m)}</span>`)
    .join('');

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Vocal range report · ${who}</title>
<style>
  @page { size: A4; margin: 14mm 14mm 12mm; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E1A12; margin: 0; font-size: 11.5px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .head { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #F5B820; padding-bottom: 10px; }
  .brand { font-weight: 800; font-size: 22px; letter-spacing: -0.5px; }
  .brand b { color: #C98A06; }
  .muted { color: #6E6555; }
  .hero { margin-top: 16px; background: linear-gradient(120deg, #FFE08A, #F5B820 55%, #D99A0B); border-radius: 14px; padding: 16px 18px; color: #1E1A12; }
  .over { text-transform: uppercase; letter-spacing: 1.6px; font-size: 10px; font-weight: 700; opacity: .8; }
  .vt { font-size: 30px; font-weight: 800; letter-spacing: -0.6px; margin: 2px 0 4px; }
  .stats { display: flex; gap: 10px; margin-top: 14px; }
  .stat { flex: 1; border: 1px solid #ECE3CF; border-radius: 10px; padding: 9px 11px; }
  .stat .k { font-size: 9.5px; text-transform: uppercase; letter-spacing: 1.2px; color: #6E6555; font-weight: 700; }
  .stat .v { font-size: 17px; font-weight: 800; margin-top: 2px; }
  .stat .s { color: #6E6555; font-size: 10px; }
  h2 { font-size: 13px; margin: 18px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #ECE3CF; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 5px 0; vertical-align: top; border-bottom: 1px solid #F3ECDC; }
  td.k { width: 34%; color: #6E6555; font-weight: 600; padding-right: 10px; }
  .chart { margin-top: 6px; }
  .row { display: flex; align-items: center; height: 19px; }
  .row .lbl { width: 96px; font-size: 10px; color: #6E6555; }
  .row.mine .lbl { color: #1E1A12; font-weight: 800; }
  .track { position: relative; flex: 1; height: 100%; }
  .band { position: absolute; top: 4px; height: 11px; border-radius: 6px; opacity: .38; }
  .row.mine .band { opacity: .85; }
  .plot { position: relative; margin-left: 96px; }
  .you { position: absolute; top: -${VOICE_TYPES.length * 19}px; height: ${VOICE_TYPES.length * 19}px; border-left: 2px solid #1E1A12; border-right: 2px solid #1E1A12; background: rgba(245,184,32,.18); }
  .ticks { position: relative; height: 14px; margin-top: 2px; }
  .ticks span { position: absolute; transform: translateX(-50%); font-size: 9px; color: #8E8471; }
  .note { margin-top: 10px; background: #FBF7EE; border: 1px solid #ECE3CF; border-radius: 10px; padding: 9px 11px; }
  .foot { margin-top: 16px; font-size: 9px; color: #8E8471; border-top: 1px solid #ECE3CF; padding-top: 8px; }
</style></head><body>
  <div class="head">
    <div><div class="brand">Oris<b>.</b></div><div class="muted">Gospel vocal trainer · Vocal range report</div></div>
    <div style="text-align:right"><div style="font-weight:700">${who}</div><div class="muted">Tested ${esc(date ?? '')}</div></div>
  </div>

  <div class="hero">
    <div class="over">Voice type</div>
    <div class="vt">${esc(type.name)}</div>
    <div>${esc(type.description)}</div>
  </div>

  <div class="stats">
    <div class="stat"><div class="k">Lowest note</div><div class="v">${midiToLabel(low)}</div><div class="s">${hz(low)}</div></div>
    <div class="stat"><div class="k">Highest note</div><div class="v">${midiToLabel(high)}</div><div class="s">${hz(high)}</div></div>
    <div class="stat"><div class="k">Span</div><div class="v">${semis} semitones</div><div class="s">${(semis / 12).toFixed(1)} octaves</div></div>
  </div>

  <h2>Your range against the six voice types</h2>
  <div class="chart">
    ${rows}
    <div class="plot"><div class="you" style="left:${pct(low)}%;width:${Math.max(0.6, pct(high) - pct(low))}%"></div><div class="ticks">${ticks}</div></div>
  </div>

  <h2>Voice profile</h2>
  <table>
    <tr><td class="k">Typical ${esc(type.name)} range</td><td>${midiToLabel(type.low)} – ${midiToLabel(type.high)}</td></tr>
    <tr><td class="k">Comfort zone (tessitura)</td><td>${midiToLabel(type.tessitura[0])} – ${midiToLabel(type.tessitura[1])}</td></tr>
    <tr><td class="k">First passaggio (primo)</td><td>around ${passaggioLabel(type.primo)} (${hz(type.primo)}): chest voice starts handing over to the middle voice</td></tr>
    <tr><td class="k">Second passaggio (secondo)</td><td>around ${passaggioLabel(type.secondo)} (${hz(type.secondo)}): the turn into the upper (head) voice</td></tr>
    ${type.passaggioVariants ? `<tr><td class="k">By subtype</td><td>${esc(type.passaggioVariants)}</td></tr>` : ''}
    <tr><td class="k">Choir part</td><td>${esc(type.choirPart)}</td></tr>
    <tr><td class="k">Role in gospel</td><td>${esc(type.gospelRole)}</td></tr>
    <tr><td class="k">Warm-up starting window</td><td>${midiToLabel(type.warmupStart)} rising to ${midiToLabel(type.warmupEnd)}</td></tr>
    <tr><td class="k">Listen to</td><td>${esc(type.listenTo.join(', '))}</td></tr>
  </table>

  ${r.alsoFits ? `<div class="note">Your range also fits <b>${esc(r.alsoFits.name)}</b>. Range alone doesn't settle voice type: timbre, where your passaggi fall and where you sing most comfortably matter too. A voice teacher can confirm.</div>` : ''}

  <div class="foot">
    Pitch names use scientific pitch notation (middle C = C4) with A4 = ${a4} Hz. Passaggio pitches are approximate teaching reference points from
    Richard Miller, <i>The Structure of Singing</i> (1986), <i>Training Tenor Voices</i> (1993) and <i>Securing Baritone, Bass-Baritone, and Bass Voices</i> (2008);
    individual voices vary. The range shown is what you held steadily during the test; it grows with warm-ups and training.
    Generated by Oris · ${ORIS_LINK}
  </div>
</body></html>`;
}
