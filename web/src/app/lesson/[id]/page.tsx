import { ALL_LESSONS } from '@/data/curriculum';
import { LessonScreen } from '~/shell/screens';

/** Every lesson is pre-rendered, so the whole course works offline once installed. */
export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ id: l.id }));
}

export default function Page() {
  return <LessonScreen />;
}
