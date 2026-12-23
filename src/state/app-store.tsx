import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';

import type { VoiceTypeId } from '@/data/voice-types';
import type { Level } from '@/data/types';

export type ThemePreference = 'system' | 'light' | 'dark';

export type PracticeEntry = { date: string; minutes: number };
export type XpEntry = { date: string; xp: number };

/** XP rewards — tuned so a focused 10–15 minute session reaches the Regular goal. */
export const XP = {
  lessonBase: 10,
  perCorrect: 5,
  perfectBonus: 10,
  perPracticeMinute: 2,
  earCorrect: 2,
  rangeTest: 30,
} as const;

export const DAILY_GOALS = [
  { xp: 20, label: 'Casual' },
  { xp: 50, label: 'Regular' },
  { xp: 100, label: 'Serious' },
  { xp: 150, label: 'Intense' },
] as const;

export type AppState = {
  hydrated: boolean;
  onboarded: boolean;
  /** Whether the first-run feature walkthrough has been shown. */
  tourSeen: boolean;
  /** The Home "Start here" checklist was dismissed. */
  firstStepsDismissed: boolean;
  name: string;
  level: Level;
  goals: string[];
  voiceType: VoiceTypeId | null;
  range: { low: number; high: number } | null;
  /** When the range test was last completed (ISO time); its result can be reopened anytime. */
  rangeTestedAt: string | null;
  completedLessons: string[];
  /** ISO day strings (YYYY-MM-DD) with any practice. */
  practiceDays: string[];
  practiceLog: PracticeEntry[];
  earTraining: { correct: number; total: number; best: number };
  /** Total XP ever earned. */
  xp: number;
  xpLog: XpEntry[];
  dailyGoal: number;
  /** Best quiz result per lesson: 1–3 stars. */
  lessonStars: Record<string, number>;
  achievementsSeen: string[];
  /** Per-day counters for daily quests. */
  daily: { date: string; lessons: number; ear: number };
  settings: {
    theme: ThemePreference;
    reminders: boolean;
    reminderHour: number;
    reminderMinute: number;
    haptics: boolean;
    a4: number;
    metronomeBpm: number;
  };
  pushToken: string | null;
};

export const initialState: AppState = {
  hydrated: false,
  onboarded: false,
  tourSeen: false,
  firstStepsDismissed: false,
  name: '',
  level: 'beginner',
  goals: [],
  voiceType: null,
  range: null,
  rangeTestedAt: null,
  completedLessons: [],
  practiceDays: [],
  practiceLog: [],
  earTraining: { correct: 0, total: 0, best: 0 },
  xp: 0,
  xpLog: [],
  dailyGoal: 50,
  lessonStars: {},
  achievementsSeen: [],
  daily: { date: '', lessons: 0, ear: 0 },
  settings: {
    theme: 'system',
    reminders: true,
    reminderHour: 18,
    reminderMinute: 30,
    haptics: true,
    a4: 440,
    metronomeBpm: 80,
  },
  pushToken: null,
};

type Action =
  | { type: 'hydrate'; state: Partial<AppState> }
  | { type: 'patch'; patch: Partial<AppState> }
  | { type: 'settings'; patch: Partial<AppState['settings']> }
  | { type: 'completeLesson'; id: string; stars?: number; xp?: number }
  | { type: 'awardXp'; amount: number }
  | { type: 'seeAchievement'; id: string }
  | { type: 'uncompleteLesson'; id: string }
  | { type: 'logPractice'; minutes: number; date?: string }
  | { type: 'earResult'; correct: boolean; streak: number }
  | { type: 'reset' };

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function bumpDaily(state: AppState, key: 'lessons' | 'ear'): AppState {
  const day = todayKey();
  const base = state.daily.date === day ? state.daily : { date: day, lessons: 0, ear: 0 };
  return { ...state, daily: { ...base, [key]: base[key] + 1 } };
}

export const dailyCount = (s: Pick<AppState, 'daily'>, key: 'lessons' | 'ear') => (s.daily.date === todayKey() ? s.daily[key] : 0);

function addXp(state: AppState, amount: number, day = todayKey()): AppState {
  if (amount <= 0) return state;
  const has = state.xpLog.some((e) => e.date === day);
  const xpLog = has ? state.xpLog.map((e) => (e.date === day ? { ...e, xp: e.xp + amount } : e)) : [...state.xpLog, { date: day, xp: amount }].slice(-120);
  return {
    ...state,
    xp: state.xp + amount,
    xpLog,
    practiceDays: state.practiceDays.includes(day) ? state.practiceDays : [...state.practiceDays, day].slice(-400),
  };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'hydrate':
      return {
        ...state,
        ...action.state,
        settings: { ...state.settings, ...action.state.settings },
        earTraining: { ...state.earTraining, ...action.state.earTraining },
        hydrated: true,
      };
    case 'patch':
      return { ...state, ...action.patch };
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'completeLesson': {
      const prevStars = state.lessonStars[action.id] ?? 0;
      const next: AppState = {
        ...state,
        completedLessons: state.completedLessons.includes(action.id) ? state.completedLessons : [...state.completedLessons, action.id],
        lessonStars: { ...state.lessonStars, [action.id]: Math.max(prevStars, action.stars ?? 1) },
      };
      return addXp(bumpDaily(next, 'lessons'), action.xp ?? XP.lessonBase);
    }
    case 'uncompleteLesson':
      return { ...state, completedLessons: state.completedLessons.filter((x) => x !== action.id) };
    case 'logPractice': {
      const day = action.date ?? todayKey();
      const existing = state.practiceLog.find((p) => p.date === day);
      const practiceLog = existing
        ? state.practiceLog.map((p) => (p.date === day ? { ...p, minutes: p.minutes + action.minutes } : p))
        : [...state.practiceLog, { date: day, minutes: action.minutes }].slice(-120);
      return addXp({ ...state, practiceLog }, action.minutes * XP.perPracticeMinute, day);
    }
    case 'awardXp':
      return addXp(state, action.amount);
    case 'seeAchievement':
      return state.achievementsSeen.includes(action.id) ? state : { ...state, achievementsSeen: [...state.achievementsSeen, action.id] };
    case 'earResult':
      return {
        ...addXp(action.correct ? bumpDaily(state, 'ear') : state, action.correct ? XP.earCorrect : 0),
        earTraining: {
          correct: state.earTraining.correct + (action.correct ? 1 : 0),
          total: state.earTraining.total + 1,
          best: Math.max(state.earTraining.best, action.streak),
        },
      };
    case 'reset':
      return { ...initialState, hydrated: true };
  }
}

/** Consecutive-day streak ending today (or yesterday, so it isn't lost before practice). */
export function computeStreak(days: string[], now = new Date()): number {
  const set = new Set(days);
  const d = new Date(now);
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

const STORAGE_KEY = 'oris.state.v1';

type Ctx = {
  state: AppState;
  dispatch: (a: Action) => void;
  updateSettings: (p: Partial<AppState['settings']>) => void;
  streak: number;
};

const AppContext = createContext<Ctx | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => dispatch({ type: 'hydrate', state: raw ? JSON.parse(raw) : {} }))
      .catch(() => dispatch({ type: 'hydrate', state: {} }));
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const { hydrated: _h, ...persist } = state;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persist)).catch(() => {});
  }, [state]);

  const updateSettings = useCallback((patch: Partial<AppState['settings']>) => dispatch({ type: 'settings', patch }), []);
  const streak = useMemo(() => computeStreak(state.practiceDays), [state.practiceDays]);
  const value = useMemo(() => ({ state, dispatch, updateSettings, streak }), [state, updateSettings, streak]);

  return <AppContext value={value}>{children}</AppContext>;
}

export function useAppStore() {
  const ctx = use(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
