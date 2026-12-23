import type { Metadata } from 'next';

import { RiffsScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Riff Builder' };

export default function Page() {
  return <RiffsScreen />;
}
