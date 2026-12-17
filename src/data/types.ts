export type Level = 'beginner' | 'intermediate' | 'advanced' | 'pro';

export const LEVELS: { id: Level; label: string; blurb: string }[] = [
  { id: 'beginner', label: 'Beginner', blurb: 'New to singing or never trained' },
  { id: 'intermediate', label: 'Intermediate', blurb: 'Sing in choir, know the basics' },
  { id: 'advanced', label: 'Advanced', blurb: 'Lead songs, working on style & runs' },
  { id: 'pro', label: 'Pro', blurb: 'Performing / leading worship regularly' },
];

export type SongExample = {
  title: string;
  artist: string;
  /** What to listen for. */
  focus: string;
};

export type Resource = {
  title: string;
  author: string;
  kind: 'video' | 'book' | 'channel' | 'article';
  url?: string;
  note?: string;
};

/** Routes into the in-app studio tools. */
export type ToolId = 'tuner' | 'metronome' | 'range' | 'warmups' | 'ear' | 'piano' | 'harmony' | 'riffs';

export type LessonSection = { heading: string; body: string; bullets?: string[] };

export type Lesson = {
  id: string;
  title: string;
  level: Level;
  minutes: number;
  summary: string;
  sections: LessonSection[];
  tips?: string[];
  /** IDs from WARMUPS that can be played inside the lesson. */
  exercises?: string[];
  songs?: SongExample[];
  resources?: Resource[];
  tool?: { id: ToolId; label: string };
};

export type Module = {
  id: string;
  title: string;
  subtitle: string;
  icon: string; // Ionicons name
  level: Level;
  lessons: Lesson[];
};

export const youtubeSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
