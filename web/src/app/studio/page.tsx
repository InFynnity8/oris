import type { Metadata } from 'next';

import { StudioScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Studio' };

export default function Page() {
  return <StudioScreen />;
}
