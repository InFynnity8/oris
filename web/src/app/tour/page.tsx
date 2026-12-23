import type { Metadata } from 'next';

import { TourScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Tour' };

export default function Page() {
  return <TourScreen />;
}
