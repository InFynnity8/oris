import type { Metadata, Viewport } from 'next';

import { AppShell } from '~/shell/app-shell';

import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Oris — Gospel Vocal Trainer', template: '%s · Oris' },
  description: 'Train your voice from beginner to advanced: range test, warm-ups, riffs and runs, harmony, ear training, a tuner and a metronome.',
  applicationName: 'Oris',
  appleWebApp: { capable: true, title: 'Oris', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false },
  icons: { apple: '/icons/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBF7EE' },
    { media: '(prefers-color-scheme: dark)', color: '#0C0A06' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
