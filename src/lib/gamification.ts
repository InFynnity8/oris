/**
 * Progression rules: ranks, achievements, daily goal and path unlocking.
 * All derived from persisted state, so nothing can drift out of sync.
 */
import { ALL_LESSONS, levelRank, MODULES, type Module } from '@/data/curriculum';
import { computeStreak, todayKey, type AppState } from '@/state/app-store';

export const RANKS = [
  { xp: 0, title: 'Choir Rookie', icon: 'musical-note' },
  { xp: 100, title: 'Section Singer', icon: 'people' },
  { xp: 300, title: 'Harmony Holder', icon: 'git-network' },
  { xp: 700, title: 'Worship Voice', icon: 'mic' },
  { xp: 1500, title: 'Lead Vocalist', icon: 'star' },
  { xp: 3000, title: 'Psalmist', icon: 'sparkles' },
  { xp: 6000, title: 'Gospel Legend', icon: 'trophy' },
] as const;

export function rankFor(xp: number) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i];
  const next = RANKS[i + 1];
  const progress = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { index: i, ...cur, next, progress, toNext: next ? next.xp - xp : 0 };
}

export const xpToday = (s: Pick<AppState, 'xpLog'>, day = todayKey()) => s.xpLog.find((e) => e.date === day)?.xp ?? 0;

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  /** Returns 0..1 progress. Unlocked at 1. */
  progress: (s: AppState, streak: number) => number;
};

const moduleDone = (s: AppState, id: string) => {
  const m = MODULES.find((x) => x.id === id);
  if (!m) return 0;
  return m.lessons.filter((l) => s.completedLessons.includes(l.id)).length / m.lessons.length;
};
const ratio = (v: number, target: number) => Math.min(1, v / target);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-note', title: 'First Note', description: 'Complete your first lesson', icon: 'musical-note', progress: (s) => ratio(s.completedLessons.length, 1) },
  { id: 'range-finder', title: 'Range Finder', description: 'Discover your voice type with the Range Test', icon: 'stats-chart', progress: (s) => (s.range ? 1 : 0) },
  { id: 'streak-3', title: 'Warming Up', description: 'Reach a 3-day streak', icon: 'flame', progress: (_, k) => ratio(k, 3) },
  { id: 'streak-7', title: 'On Fire', description: 'Reach a 7-day streak', icon: 'flame', progress: (_, k) => ratio(k, 7) },
  { id: 'streak-30', title: 'Faithful', description: 'Reach a 30-day streak', icon: 'bonfire', progress: (_, k) => ratio(k, 30) },
  { id: 'ear-25', title: 'Golden Ear', description: 'Answer 25 ear-training questions correctly', icon: 'ear', progress: (s) => ratio(s.earTraining.correct, 25) },
  { id: 'ear-streak-10', title: 'Perfect Pitch', description: 'Get 10 ear-training answers right in a row', icon: 'radio', progress: (s) => ratio(s.earTraining.best, 10) },
  { id: 'perfect-5', title: 'Flawless', description: 'Earn 3 stars on 5 lessons', icon: 'star', progress: (s) => ratio(Object.values(s.lessonStars).filter((v) => v >= 3).length, 5) },
  { id: 'foundations', title: 'Solid Foundation', description: 'Finish the Vocal Foundations unit', icon: 'body', progress: (s) => moduleDone(s, 'foundations') },
  { id: 'theory', title: 'Theory Scholar', description: 'Finish Music Theory for Singers', icon: 'school', progress: (s) => moduleDone(s, 'theory') },
  { id: 'runs', title: 'Run Master', description: 'Finish the Riffs & Runs unit', icon: 'git-branch', progress: (s) => moduleDone(s, 'riffs-runs') },
  { id: 'harmony', title: 'Choir Captain', description: 'Finish Harmony & Choir', icon: 'people', progress: (s) => moduleDone(s, 'harmony') },
  { id: 'vamp', title: 'Vamp Leader', description: 'Finish Ad-libs & Vamps', icon: 'flash', progress: (s) => moduleDone(s, 'adlibs') },
  { id: 'minutes-60', title: 'Dedicated', description: 'Practise for 60 minutes in total', icon: 'time', progress: (s) => ratio(s.practiceLog.reduce((a, p) => a + p.minutes, 0), 60) },
  { id: 'xp-1000', title: 'Rising Star', description: 'Earn 1,000 XP', icon: 'sparkles', progress: (s) => ratio(s.xp, 1000) },
  { id: 'graduate', title: 'Gospel Graduate', description: 'Complete every lesson in Oris', icon: 'trophy', progress: (s) => ratio(s.completedLessons.length, ALL_LESSONS.length) },
];

export function unlockedAchievements(s: AppState) {
  const streak = computeStreak(s.practiceDays);
  return ACHIEVEMENTS.filter((a) => a.progress(s, streak) >= 1);
}

/* ------------------------------------------------------------------ */
/* Path unlocking                                                      */
/* ------------------------------------------------------------------ */

/**
 * A unit is open when it's at or below the learner's level, or the unit
 * before it is fully complete. Inside an open unit, lessons unlock in order.
 */
export function unitUnlocked(s: AppState, mod: Module): boolean {
  const i = MODULES.indexOf(mod);
  if (i <= 0 || levelRank(mod.level) <= levelRank(s.level)) return true;
  const prev = MODULES[i - 1];
  return prev.lessons.every((l) => s.completedLessons.includes(l.id));
}

export type NodeState = 'done' | 'current' | 'open' | 'locked';

export function lessonNodeState(s: AppState, mod: Module, index: number): NodeState {
  const l = mod.lessons[index];
  if (s.completedLessons.includes(l.id)) return 'done';
  if (!unitUnlocked(s, mod)) return 'locked';
  const prevDone = index === 0 || s.completedLessons.includes(mod.lessons[index - 1].id);
  if (!prevDone) return 'locked';
  return 'current';
}
