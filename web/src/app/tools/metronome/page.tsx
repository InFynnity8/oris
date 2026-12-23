import type { Metadata } from 'next';

import { MetronomeScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Metronome' };

export default function Page() {
  return <MetronomeScreen />;
}
