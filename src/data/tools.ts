import type { ToolId } from './types';

export type ToolInfo = {
  id: ToolId;
  title: string;
  subtitle: string;
  icon: string;
  href: '/tools/tuner' | '/tools/metronome' | '/tools/range-test' | '/tools/warmups' | '/tools/ear-training' | '/tools/piano' | '/tools/harmony' | '/tools/riffs';
};

export const TOOLS: ToolInfo[] = [
  { id: 'tuner', title: 'Pitch Tuner', subtitle: 'Live note, cents & pitch trail', icon: 'radio-outline', href: '/tools/tuner' },
  { id: 'warmups', title: 'Warm-ups', subtitle: 'Piano-guided, fitted to your voice', icon: 'flame-outline', href: '/tools/warmups' },
  { id: 'metronome', title: 'Metronome', subtitle: 'Tap tempo, 12/8, backbeat', icon: 'timer-outline', href: '/tools/metronome' },
  { id: 'range', title: 'Range Test', subtitle: 'Find your voice type', icon: 'stats-chart-outline', href: '/tools/range-test' },
  { id: 'ear', title: 'Ear Training', subtitle: 'Intervals, chords, pitch', icon: 'ear-outline', href: '/tools/ear-training' },
  { id: 'harmony', title: 'Harmony Lab', subtitle: 'Learn your SAT part', icon: 'people-outline', href: '/tools/harmony' },
  { id: 'riffs', title: 'Riff Builder', subtitle: 'Runs from slow to fast', icon: 'git-branch-outline', href: '/tools/riffs' },
  { id: 'piano', title: 'Piano', subtitle: 'Reference notes & drone', icon: 'musical-notes-outline', href: '/tools/piano' },
];

export const toolById = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
