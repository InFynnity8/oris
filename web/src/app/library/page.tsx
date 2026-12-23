import type { Metadata } from 'next';

import { LibraryScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Library' };

export default function Page() {
  return <LibraryScreen />;
}
