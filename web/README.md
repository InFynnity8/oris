# Oris web app

The browser and iPhone version of Oris: the same screens, lessons and tools as the Android app, installable as a PWA and deployable to Vercel.

```bash
npm install
npm run dev     # http://localhost:3000 (copies ../src into src/mobile first)
npm run build
npm run lint
```

- `src/mobile/` is generated from `../src` by `scripts/sync-mobile.mjs`. Edit the app in `../src`, never here.
- `src/shims/` holds the browser versions of React Native and Expo modules. Aliases live in `next.config.ts` and `tsconfig.json`; keep the two lists in step.
- `src/overrides/` replaces a mobile module for the web build (same relative path).
- `public/sw.js` is the service worker (offline cache, Web Push, notification taps).

Deployment (Vercel, Root Directory `web`) and the optional Web Push setup are described in the main [README](../README.md#web-app).
