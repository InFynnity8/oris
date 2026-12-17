jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { ALL_LESSONS, MODULES, nextLesson } from '@/data/curriculum';
import { QUIZZES } from '@/data/quizzes';
import { classifyRange, VOICE_TYPES } from '@/data/voice-types';
import { dailyRoutine, WARMUPS, warmupById, warmupRoots } from '@/data/warmups';
import { lessonNodeState, rankFor, unitUnlocked, unlockedAchievements, xpToday } from '@/lib/gamification';
import { PROGRESSIONS, voiceProgression } from '@/lib/harmony';
import { labelToMidi as m } from '@/lib/music';
import { computeStreak, dailyCount, initialState, reducer, todayKey, XP, type AppState } from '@/state/app-store';

const fresh = (): AppState => ({ ...initialState, hydrated: true, onboarded: true });

describe('curriculum content', () => {
  it('has unique lesson ids and 40+ lessons', () => {
    const ids = ALL_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(40);
  });

  it('every lesson has a valid 3-question quiz', () => {
    for (const l of ALL_LESSONS) {
      const q = QUIZZES[l.id];
      expect(q).toBeDefined();
      expect(q.length).toBe(3);
      for (const item of q) {
        expect(item.answer).toBeGreaterThanOrEqual(0);
        expect(item.answer).toBeLessThan(item.options.length);
        expect(new Set(item.options).size).toBe(item.options.length);
      }
    }
    expect(Object.keys(QUIZZES).every((id) => ALL_LESSONS.some((l) => l.id === id))).toBe(true);
  });

  it('references only existing warm-up exercises', () => {
    for (const l of ALL_LESSONS) for (const e of l.exercises ?? []) expect(warmupById(e)).toBeDefined();
    for (const lvl of ['beginner', 'intermediate', 'advanced', 'pro'] as const) for (const id of dailyRoutine(lvl)) expect(warmupById(id)).toBeDefined();
  });

  it('orders units beginner → pro', () => {
    const rank = { beginner: 0, intermediate: 1, advanced: 2, pro: 3 };
    const levels = MODULES.map((x) => rank[x.level]);
    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
  });
});

describe('voice types', () => {
  it('classifies typical ranges correctly', () => {
    expect(classifyRange(m('C4'), m('C6'))[0].type.id).toBe('soprano');
    expect(classifyRange(m('A3'), m('A5'))[0].type.id).toBe('mezzo');
    expect(classifyRange(m('F3'), m('E5'))[0].type.id).toBe('contralto');
    expect(classifyRange(m('C3'), m('C5'))[0].type.id).toBe('tenor');
    expect(classifyRange(m('A2'), m('G4'))[0].type.id).toBe('baritone');
    expect(classifyRange(m('E2'), m('E4'))[0].type.id).toBe('bass');
  });

  it('fits warm-ups inside each voice type', () => {
    for (const vt of VOICE_TYPES) {
      for (const w of WARMUPS) {
        const roots = warmupRoots(w, vt);
        expect(roots.length).toBeGreaterThan(0);
        const top = Math.max(...roots) + Math.max(...w.pattern);
        expect(top).toBeLessThanOrEqual(vt.high + 2);
      }
    }
  });
});

describe('harmony voicing', () => {
  it('produces close S > A > T stacks with smooth voice leading', () => {
    for (const p of PROGRESSIONS) {
      const v = voiceProgression(68, p.numbers);
      for (const ch of v) {
        expect(ch.soprano).toBeGreaterThan(ch.alto);
        expect(ch.alto).toBeGreaterThan(ch.tenor);
        expect(ch.soprano - ch.tenor).toBeLessThanOrEqual(9);
      }
      for (let i = 1; i < v.length; i++) expect(Math.abs(v[i].soprano - v[i - 1].soprano)).toBeLessThanOrEqual(7);
    }
  });
});

describe('progress & gamification', () => {
  it('awards XP and stars for lessons and tracks daily quests', () => {
    let s = reducer(fresh(), { type: 'completeLesson', id: 'posture', stars: 2, xp: 25 });
    expect(s.xp).toBe(25);
    expect(xpToday(s)).toBe(25);
    expect(s.lessonStars.posture).toBe(2);
    expect(dailyCount(s, 'lessons')).toBe(1);
    s = reducer(s, { type: 'completeLesson', id: 'posture', stars: 1, xp: 10 });
    expect(s.lessonStars.posture).toBe(2); // best result kept
    expect(s.completedLessons.filter((x) => x === 'posture')).toHaveLength(1);
    s = reducer(s, { type: 'earResult', correct: true, streak: 1 });
    expect(s.xp).toBe(35 + XP.earCorrect);
    expect(dailyCount(s, 'ear')).toBe(1);
    s = reducer(s, { type: 'logPractice', minutes: 5 });
    expect(s.xp).toBe(35 + XP.earCorrect + 5 * XP.perPracticeMinute);
  });

  it('counts consecutive-day streaks', () => {
    const d = (offset: number) => {
      const x = new Date();
      x.setDate(x.getDate() - offset);
      return todayKey(x);
    };
    expect(computeStreak([d(0), d(1), d(2)])).toBe(3);
    expect(computeStreak([d(1), d(2)])).toBe(2); // today not yet practised: streak survives
    expect(computeStreak([d(0), d(2)])).toBe(1);
    expect(computeStreak([])).toBe(0);
  });

  it('computes ranks', () => {
    expect(rankFor(0).title).toBe('Choir Rookie');
    expect(rankFor(150).title).toBe('Section Singer');
    expect(rankFor(150).toNext).toBe(150);
    expect(rankFor(99999).next).toBeUndefined();
  });

  it('unlocks the path in order and by level', () => {
    const s = fresh();
    const foundations = MODULES[0];
    expect(lessonNodeState(s, foundations, 0)).toBe('current');
    expect(lessonNodeState(s, foundations, 1)).toBe('locked');
    const riffs = MODULES.find((x) => x.id === 'riffs-runs')!;
    expect(unitUnlocked(s, riffs)).toBe(false);
    expect(unitUnlocked({ ...s, level: 'advanced' }, riffs)).toBe(true);
    const done = reducer(s, { type: 'completeLesson', id: foundations.lessons[0].id });
    expect(lessonNodeState(done, foundations, 0)).toBe('done');
    expect(lessonNodeState(done, foundations, 1)).toBe('current');
    expect(nextLesson(done.completedLessons, 'beginner')?.id).toBe(foundations.lessons[1].id);
  });

  it('unlocks achievements', () => {
    let s = fresh();
    expect(unlockedAchievements(s)).toHaveLength(0);
    s = reducer(s, { type: 'completeLesson', id: 'posture' });
    expect(unlockedAchievements(s).map((a) => a.id)).toContain('first-note');
  });
});
