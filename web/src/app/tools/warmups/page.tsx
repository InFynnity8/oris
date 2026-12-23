import type { Metadata } from 'next';

import { WarmupsScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Warm-ups' };

export default function Page() {
  return <WarmupsScreen />;
}
