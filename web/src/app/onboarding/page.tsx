import type { Metadata } from 'next';

import { OnboardingScreen } from '~/shell/screens';

export const metadata: Metadata = { title: 'Welcome' };

export default function Page() {
  return <OnboardingScreen />;
}
