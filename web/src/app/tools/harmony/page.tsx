import type { Metadata } from 'next';

import { HarmonyScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Harmony Lab' };

export default function Page() {
  return <HarmonyScreen />;
}
