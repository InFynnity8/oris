import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Oris — Gospel Vocal Trainer',
    short_name: 'Oris',
    description: 'Range test, warm-ups, riffs and runs, harmony, ear training, tuner and metronome for gospel singers.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0C0A06',
    theme_color: '#0C0A06',
    categories: ['music', 'education'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Tuner', url: '/tools/tuner', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Warm-ups', url: '/tools/warmups', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      { name: 'Range test', url: '/tools/range-test', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
