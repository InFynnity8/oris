import type { Metadata } from 'next';

import { EarTrainingScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Ear Training' };

export default function Page() {
  return <EarTrainingScreen />;
}
