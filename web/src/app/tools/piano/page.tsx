import type { Metadata } from 'next';

import { PianoScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Piano' };

export default function Page() {
  return <PianoScreen />;
}
