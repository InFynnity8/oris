import type { Metadata } from 'next';

import { TunerScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Tuner' };

export default function Page() {
  return <TunerScreen />;
}
