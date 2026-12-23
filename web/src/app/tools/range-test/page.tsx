import type { Metadata } from 'next';

import { RangeTestScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Range Test' };

export default function Page() {
  return <RangeTestScreen />;
}
