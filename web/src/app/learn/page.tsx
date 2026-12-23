import type { Metadata } from 'next';

import { LearnScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Learn' };

export default function Page() {
  return <LearnScreen />;
}
