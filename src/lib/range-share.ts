import type { VoiceType } from '@/data/voice-types';
import { midiToLabel } from '@/lib/music';

export const ORIS_LINK = 'https://github.com/InFynnity8/oris/releases/latest';

/** "21 Dec 2026" — short, unambiguous across locales. */
export function formatTestDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * A range-test result as a message for chat apps. Uses WhatsApp/Telegram markup
 * (*bold*, _italic_) that reads fine as plain text everywhere else.
 */
export function rangeShareMessage(opts: { name?: string; low: number; high: number; type: VoiceType; testedAt?: string | null; link?: string }): string {
  const { low, high, type } = opts;
  const semis = high - low;
  const octaves = (semis / 12).toFixed(1);
  const date = formatTestDate(opts.testedAt);
  const who = opts.name?.trim() ? `${opts.name.trim()}'s` : 'My';
  return [
    `🎤 *${who} vocal range*`,
    '',
    `🎶 Voice type: *${type.name}*`,
    `↕️ Range: *${midiToLabel(low)} – ${midiToLabel(high)}*`,
    `📏 ${semis} semitones · ${octaves} octaves`,
    `🎯 Comfort zone: ${midiToLabel(type.tessitura[0])} – ${midiToLabel(type.tessitura[1])}`,
    `🎼 Choir part: ${type.choirPart}`,
    date ? `📅 Tested ${date}` : null,
    '',
    `_Measured with Oris, the gospel vocal trainer. Find your voice type:_`,
    opts.link ?? ORIS_LINK,
  ]
    .filter((l) => l !== null)
    .join('\n');
}
