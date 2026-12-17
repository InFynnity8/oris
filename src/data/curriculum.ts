import { CORE_MODULES, VIDEO_FIND_RANGE, VIDEO_RANGE_TEST } from './modules-core';
import { STYLE_MODULES } from './modules-style';
import type { Lesson, Level, Module, Resource } from './types';

export * from './types';

const ORDER = ['foundations', 'know-your-voice', 'warmups', 'theory', 'ear', 'rhythm', 'riffs-runs', 'gospel-technique', 'harmony', 'adlibs', 'stage'];
export const MODULES: Module[] = [...CORE_MODULES, ...STYLE_MODULES].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));

export const ALL_LESSONS: (Lesson & { moduleId: string })[] = MODULES.flatMap((m) =>
  m.lessons.map((l) => ({ ...l, moduleId: m.id })),
);

export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
export const moduleById = (id: string) => MODULES.find((m) => m.id === id);

const LEVEL_ORDER: Level[] = ['beginner', 'intermediate', 'advanced', 'pro'];
export const levelRank = (l: Level) => LEVEL_ORDER.indexOf(l);

/** Next recommended lesson: first incomplete lesson at or below the learner's level, else any incomplete. */
export function nextLesson(completed: string[], level: Level) {
  const done = new Set(completed);
  return (
    ALL_LESSONS.find((l) => !done.has(l.id) && levelRank(l.level) <= levelRank(level)) ??
    ALL_LESSONS.find((l) => !done.has(l.id))
  );
}

export const LIBRARY: { section: string; items: Resource[] }[] = [
  {
    section: 'Featured videos',
    items: [
      VIDEO_RANGE_TEST,
      VIDEO_FIND_RANGE,
      { title: 'Aussie Vocal Coach — full channel', author: 'Aussie Vocal Coach', kind: 'channel', url: 'https://www.youtube.com/@aussievocalcoach', note: 'Range tests, warm-ups and technique breakdowns.' },
      { title: 'Singeo — full channel', author: 'Singeo', kind: 'channel', url: 'https://www.youtube.com/@SingeoOfficial', note: 'Practical lessons on range, keys and technique.' },
    ],
  },
  {
    section: 'Recommended books',
    items: [
      { title: 'Set Your Voice Free', author: 'Roger Love', kind: 'book', note: 'Accessible guide to speech-level technique and breath.' },
      { title: 'The Contemporary Singer', author: 'Anne Peckham (Berklee Press)', kind: 'book', note: 'Structured contemporary technique with exercises.' },
      { title: 'Vocal Workouts for the Contemporary Singer', author: 'Anne Peckham (Berklee Press)', kind: 'book', note: 'Daily warm-up and agility workouts.' },
      { title: 'Complete Vocal Technique', author: 'Cathrine Sadolin', kind: 'book', note: 'Research-based approach to modes, effects and distortion.' },
      { title: 'Singing for the Stars', author: 'Seth Riggs', kind: 'book', note: 'The classic speech-level singing method.' },
      { title: 'The Structure of Singing', author: 'Richard Miller', kind: 'book', note: 'In-depth vocal pedagogy for serious students.' },
      { title: 'Music Theory for Dummies', author: 'Michael Pilhofer & Holly Day', kind: 'book', note: 'Friendly theory foundations.' },
    ],
  },
  {
    section: 'Listening playlists',
    items: [
      { title: 'Gospel vocal runs — study list', author: 'YouTube search', kind: 'video', url: 'https://www.youtube.com/results?search_query=gospel+vocal+runs+tutorial', note: 'Tutorials and breakdowns of gospel runs.' },
      { title: 'Gospel choir harmony parts', author: 'YouTube search', kind: 'video', url: 'https://www.youtube.com/results?search_query=gospel+choir+parts+soprano+alto+tenor', note: 'Part-learning videos for choir songs.' },
      { title: 'Ad-libs and vamps in gospel', author: 'YouTube search', kind: 'video', url: 'https://www.youtube.com/results?search_query=gospel+vamp+ad+libs+tutorial', note: 'How leads build a vamp.' },
    ],
  },
];
