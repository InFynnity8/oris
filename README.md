<div align="center">

<img src="assets/images/icon.png" width="120" alt="Oris app icon" />

# Oris — Gospel Vocal Studio

**Train your voice from your first breath to leading the vamp.**

A gamified vocal-training app for gospel singers of every level. It covers range and voice-type discovery, warm-ups keyed to your voice, a real-time pitch tuner, metronome, ear training, harmony, riffs & runs, ad-libs, stage craft and music theory for vocalists.

![Expo SDK 58](https://img.shields.io/badge/Expo_SDK-58-1E1708?logo=expo&logoColor=F5B820)
![React Native 0.88](https://img.shields.io/badge/React_Native-0.88-1E1708?logo=react&logoColor=F5B820)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1E1708?logo=typescript&logoColor=F5B820)
![Platforms](https://img.shields.io/badge/platforms-Android_·_iOS_·_Web-F5B820)
![License](https://img.shields.io/badge/license-MIT-F5B820)

[![Download for Android](https://img.shields.io/github/v/release/InFynnity8/oris?label=Download%20APK&logo=android&logoColor=1E1708&color=F5B820&style=for-the-badge)](https://github.com/InFynnity8/oris/releases/latest)
[![Open the web app](https://img.shields.io/badge/iPhone_%26_web-Open_Oris-F5B820?logo=safari&logoColor=1E1708&style=for-the-badge)](https://oris-chorans.vercel.app)

</div>

---

## Download

**Android:** download the latest APK from **[GitHub Releases](https://github.com/InFynnity8/oris/releases/latest)**.
Each release lists what changed and has the APK (`oris-<version>.apk`) under **Assets**. Older versions are on the [releases page](https://github.com/InFynnity8/oris/releases).

1. Open the link on your Android phone and download `oris-<version>.apk`.
2. Tap the file. If Android asks, allow installs from your browser or file manager.
3. Open **Oris**. The first launch asks for your name, level and goals, then walks you through the app.

To update, install the newer APK over the old one. Your progress is kept.

**iPhone, iPad and computers:** open the **Oris web app** at **[oris-chorans.vercel.app](https://oris-chorans.vercel.app)**. It has the same lessons, tools and progress tracking as the Android app and runs in any modern browser. Install it like an app:

- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**. Reminders on iPhone need this step (iOS 16.4 or later).
- **Android / desktop Chrome or Edge:** tap **Install** in the banner, or **Install app** in the browser menu.

See [Web app](#web-app) for how it is built and deployed.

## Contents

- [Download](#download)
- [Features](#features)
- [The learning path](#the-learning-path)
- [Studio tools](#studio-tools)
- [How it works (audio engineering)](#how-it-works-audio-engineering)
- [Getting started](#getting-started)
- [Building & releasing](#building--releasing)
- [Web app](#web-app)
- [Push notifications](#push-notifications)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Content sources & credits](#content-sources--credits)

## Features

| | |
|---|---|
| 🧭 **Guided first run** | A swipeable walkthrough shows every part of the app on first launch (replay it anytime from **How Oris works** on Home), and a *Start here* checklist leads new singers through their first voice test, warm-up, lesson and ear drill |
| 🗺️ **Learning path** | A winding, unlockable road map of **11 units and 45 lessons**, from Beginner to Pro, with unit trophies |
| 🎯 **Lesson checks** | A 3-question quiz after every lesson. Some questions are audio. Missed questions come back at the end, and you earn **1–3 stars** |
| ⚡ **XP, ranks & daily goals** | Earn XP for lessons, practice minutes and ear training. Climb 7 ranks from *Choir Rookie* to *Gospel Legend*. Pick a daily goal from Casual to Intense |
| 🔥 **Streaks & quests** | Daily streak, a 7-day activity strip and three daily quests |
| 🏆 **Achievements** | 16 badges with progress rings and a celebration pop-up when you unlock one |
| 🎤 **Range test** | Detects your lowest and highest *held* notes and classifies you into one of **6 voice types**. The result is saved, so you can reopen it any time. Share it as text (WhatsApp-ready) or download a one-page **PDF report** with your first and second passaggio (primo and secondo), comfort zone and choir part |
| 🔥 **Warm-up player** | Piano-guided exercises that climb and descend by semitones within *your* voice type's range |
| 📈 **Pitch tuner** | Live note, cents gauge and scrolling pitch trail, plus a "match a note" target mode |
| ⏱️ **Metronome** | Sample-accurate, with tap tempo, 2/4 to 12/8, subdivisions, a 2 & 4 backbeat accent and gospel tempo presets |
| 👂 **Ear training** | Interval, chord-quality and pitch-direction quizzes at 3 difficulties |
| 👥 **Harmony Lab** | Voice-led Soprano/Alto/Tenor stacks over gospel progressions. Solo your part, or mute it and sing along |
| ⚡ **Riff Builder** | Gospel run library (pentatonic, blue-note, blues cascades) at 50–125% speed with call-and-response gaps |
| 🎹 **Piano** | 4-octave reference keyboard with scale highlighting (numbers or solfège) and a drone |
| 🌗 **Light & dark** | Gold / amber design system. Follows the system setting or can be forced either way |
| 🔔 **Notifications** | Daily practice reminders with a rotating coaching tip that opens the right screen, plus Expo push registration |

## The learning path

| # | Unit | Level | Highlights |
|---|------|-------|-----------|
| 1 | Vocal Foundations | Beginner | Posture, diaphragmatic breathing, support (appoggio), chest / head / mix, vocal health |
| 2 | Know Your Voice | Beginner | Range vs tessitura, the 6 voice types, finding your key |
| 3 | Warm-ups by Voice Type | Beginner | Why warm up, female and male routines |
| 4 | Music Theory for Singers | Beginner | Notes, major scale & solfège, intervals, chords & Nashville numbers, keys |
| 5 | Ear Training | Beginner | Pitch matching, intervals, chord colour |
| 6 | Rhythm & Timing | Beginner | Pulse, clapping on 2 & 4, subdivision, the 12/8 gospel feel, the pocket |
| 7 | Riffs & Runs | Intermediate | Pentatonics, blue notes, building runs from cells, agility |
| 8 | Gospel Vocal Technique | Intermediate | Tone, safe belting, vibrato, grit, dynamics, diction |
| 9 | Harmony & Choir | Intermediate | SATB vs the gospel SAT stack, singing 3rds, blend |
| 10 | Ad-libs & Vamps | Advanced | Ad-lib fundamentals, leading a vamp, building vocabulary |
| 11 | Stage & Leadership | Advanced | Mic technique, stage presence, leading worship, working with the band |

Units at or below your chosen level are open straight away. Later units unlock when you finish the one before. Lessons link to real gospel recordings to listen to, by artists including Richard Smallwood, Kirk Franklin, Tasha Cobbs Leonard, CeCe Winans, Yolanda Adams, Marvin Sapp, Karen Clark Sheard, VaShawn Mitchell, Travis Greene, Nathaniel Bassey, Diana Hamilton and Sinach. These open as YouTube searches, so the links never go stale.

## Studio tools

The **6 voice types** and the ranges Oris uses to fit warm-ups:

| Voice type | Typical range | Warm-up window |
|---|---|---|
| Soprano | C4 – C6 | C4 → F5 |
| Mezzo-Soprano | A3 – A5 | A3 → D5 |
| Contralto (Alto) | F3 – F5 | F3 → A4 |
| Tenor | C3 – C5 | C3 → F4 |
| Baritone | A2 – A4 | A2 → D4 |
| Bass | E2 – E4 | E2 → A3 |

There are **12 warm-ups**, grouped as Breath, Resonance, Range, Agility, Riffs and Cool-down: lip trills, humming, "NG" sirens, staccato "ha", "nay" and "mum" octaves, a 1.5-octave scale, the pentatonic run drill, the gospel turn, the blues run, messa di voce and a descending sigh. A daily routine is generated for your level.

## How it works (audio engineering)

Oris has **no third-party audio engine**. Everything is built on first-party Expo modules.

**Pitch detection.** `expo-audio`'s `useAudioStream` delivers raw 48 kHz float PCM from the mic. Oris downsamples it to about 16 kHz and runs the **YIN algorithm** (de Cheveigné & Kawahara, 2002) with parabolic interpolation on a 64 ms sliding window, about 20 times a second. A 5-frame median filter removes octave glitches. A unit test confirms accuracy within ±5 cents from E2 to B5. See [`src/lib/pitch.ts`](src/lib/pitch.ts).

**Synthesis.** Instead of firing sounds from JavaScript timers, which jitter, Oris **renders audio offline** to 16-bit WAV files: a wavetable piano and pad with detuned oscillators and exponential decay, plus synthesized metronome clicks. Files are cached and played with `expo-audio`, which makes metronome loops and warm-up patterns **sample-accurate**. See [`src/lib/synth.ts`](src/lib/synth.ts) and [`src/lib/audio-engine.ts`](src/lib/audio-engine.ts).

**Harmony voicing.** Close-position triads are chosen by minimum voice movement, giving the dense gospel SAT sound. See [`src/lib/harmony.ts`](src/lib/harmony.ts).

**Range classification.** Each voice type is scored on how much it overlaps your measured range and how far its extremes are from yours (the low note is weighted higher). See [`src/data/voice-types.ts`](src/data/voice-types.ts).

## Getting started

**Requirements:** Node 20+, and an Android or iOS device. The app uses native modules, so run it as a development build rather than in Expo Go.

```bash
git clone https://github.com/InFynnity8/oris.git
cd oris
npm install

# Run on a connected Android device or emulator (needs the Android SDK + JDK 17–21)
npx expo run:android

# Or start the dev server for an existing development build
npx expo start
```

Useful scripts:

```bash
npm test             # unit tests (Jest, jest-expo)
npm run typecheck    # tsc --noEmit
npm run lint         # expo lint
```

## Building & releasing

Builds use [EAS](https://docs.expo.dev/eas/). The profiles are defined in [`eas.json`](eas.json):

| Profile | Output | Use |
|---|---|---|
| `development` | Dev client | Day-to-day development |
| `preview` | Android **APK** (internal) | Testing on phones, GitHub releases |
| `production` | Android **AAB** / iOS archive | Store submission (auto-incrementing build numbers) |

```bash
npx eas-cli@latest build --platform android --profile preview      # installable APK
npx eas-cli@latest build --platform all --profile production       # store builds
npx eas-cli@latest submit --platform android                       # upload to Google Play
```

iOS builds need an Apple Developer account. EAS asks for credentials on the first iOS build.

### Publishing a GitHub release

[`.github/workflows/release.yml`](.github/workflows/release.yml) publishes a release whenever a version tag is pushed. Put the release notes and the APK link from the finished EAS build in the tag message:

```bash
git tag -a v1.0.1 --cleanup=verbatim -F notes.md   # notes.md ends with the https://expo.dev/artifacts/...apk link
git push origin v1.0.1
```

The workflow downloads the APK, attaches it as `oris-<version>.apk` and uses the rest of the message as the release notes. It runs on GitHub's own token, so no local GitHub CLI login is needed. The link can be any direct `https://…apk` URL on its own line, so a locally built APK works too once it is uploaded somewhere downloadable.

### Building an APK locally

When EAS build minutes run out, build on your own machine (Android SDK + JDK 17–21; on Windows, keep the project on a drive with ~15 GB free):

```bash
npx expo prebuild -p android          # generates android/ (git-ignored, never edit by hand)
cd android && ./gradlew assembleRelease
```

The APK is at `android/app/build/outputs/apk/release/app-release.apk`. To install it over a version from EAS, sign it with the same upload key (download it with `npx eas-cli@latest credentials -p android`) using `apksigner`, and give it a higher `versionCode` than the installed build.

## Web app

The [`web/`](web) folder is a [Next.js](https://nextjs.org) app that runs **the same screens, lessons and logic** as the phone app, so iPhone users and anyone on a computer get the full Oris experience. It is an installable **PWA** (home-screen icon, full-screen, works offline) and deploys to **Vercel**.

**How it works.** `web/scripts/sync-mobile.mjs` copies the mobile source (`src/`) into `web/src/mobile` before every `dev` and `build`. React Native and Expo imports resolve to small browser stand-ins in [`web/src/shims`](web/src/shims) (views, text, scrolling, gradients, SVG, animations, icons, storage, haptics, router). Sound and the microphone use the Web Audio API, so the tuner and range test work in the browser. There is nothing to keep in step by hand: change the app in `src/` and both builds pick it up. Two modules have web versions in [`web/src/overrides`](web/src/overrides): practice reminders (Web Push) and the range PDF (the browser's print dialog, then **Save as PDF**).

```bash
cd web
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (every lesson, unit and quiz is pre-rendered)
npm run lint
```

**Deploy to Vercel**

1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `web`. Keep **Include files outside the root directory in the Build Step** on (the default), because the build copies `../src`.
3. Deploy. The framework preset (Next.js) and the build command are detected automatically.

**Reminders on the web (optional).** Without any setup, the web app shows the daily reminder while it is open. To send reminders when it is closed (including on iPhone once Oris is on the Home Screen):

1. Run `npx web-push generate-vapid-keys`.
2. Add an Upstash Redis database from the Vercel Marketplace (it sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`).
3. Add these environment variables in Vercel, then redeploy:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | the public key from step 1 |
   | `VAPID_PRIVATE_KEY` | the private key from step 1 |
   | `VAPID_SUBJECT` | `mailto:` plus your email, or your site URL |
   | `CRON_SECRET` | any long random string |

4. In the GitHub repository, add two Actions secrets: `ORIS_WEB_URL` (your Vercel URL) and `CRON_SECRET` (the same value as above). [`.github/workflows/web-reminders.yml`](.github/workflows/web-reminders.yml) then calls `/api/push/cron` every 15 minutes, and each subscriber gets their reminder once a day at their chosen local time. (Vercel's free plan only runs its own cron jobs once a day, so the schedule runs on GitHub Actions.)

**Browser notes.** Progress is stored in the browser (local storage), so it stays on that device and browser. On iPhone, Oris sets the audio session to playback so the ring/silent switch doesn't mute practice sounds (Safari 16.4 and later). The microphone needs HTTPS, which Vercel provides.

## Push notifications

- **Local practice reminders** work out of the box. One is scheduled per weekday at the time you choose (*Profile → Practice reminders*), each with its own coaching message, and tapping it opens the matching screen.
- **Remote push.** On a physical device, Oris registers with the Expo Push Service using the EAS project ID. Long-press *"Push enabled"* in Profile to share the device token. On Android, remote push also needs FCM credentials uploaded to the EAS project ([guide](https://docs.expo.dev/push-notifications/fcm-credentials/)). Then you can send pushes with:

```bash
curl -H "Content-Type: application/json" -X POST https://exp.host/--/api/v2/push/send \
  -d '{"to":"ExponentPushToken[...]","title":"Vamp night 🔥","body":"Harmony Lab: learn your part before rehearsal","data":{"url":"/tools/harmony"}}'
```

## Project structure

```text
src/
├── app/                      # Expo Router screens (file-based routing)
│   ├── (tabs)/               # Home · Learn (road map) · Studio · Profile
│   ├── tools/                # tuner, metronome, range-test, warmups, ear-training, piano, harmony, riffs
│   ├── lesson/[id].tsx       # lesson reader
│   ├── quiz/[id].tsx         # Duolingo-style lesson check + results
│   ├── module/[id].tsx       # unit guidebook
│   ├── onboarding.tsx
│   ├── tour.tsx              # first-run walkthrough (replay: Home → How Oris works)
│   └── library.tsx           # videos, books, listening lists
├── components/               # UI kit (glass header/footer), keyboard, confetti, achievement pop-up, top stats bar, first-steps checklist
├── data/                     # curriculum, quizzes, warm-ups, voice types, tools
├── hooks/                    # theme, pitch detector, track player / practice timer
├── lib/                      # pitch (YIN), synth, audio engine, music theory, harmony, gamification, notifications
├── state/app-store.tsx       # persisted app state (AsyncStorage) and XP / streak reducer
└── __tests__/                # unit tests
web/                          # Next.js web app / PWA (shares src/ through browser shims)
├── src/app/                  # routes, layout, manifest, push API
├── src/shell/                # tab bar, header, onboarding gate, install prompt, reminders
├── src/shims/                # browser versions of React Native and Expo modules
├── src/overrides/            # web-only versions of lib/notifications and lib/range-pdf
├── public/sw.js              # service worker: offline cache, push, notification taps
└── scripts/sync-mobile.mjs   # copies ../src into web/src/mobile before dev/build
```

## Testing

There are **30 unit tests**. They cover pitch-detection accuracy across the vocal range (including harmonic-rich tones and noise rejection), music-theory helpers, WAV encoding, metronome and warm-up timing, voice-type classification, warm-up range fitting for every voice type, harmony voice leading, curriculum and quiz integrity, the XP and streak reducer, rank maths, path unlocking and achievements.

```bash
npm test
```

## Content sources & credits

Teaching material is original, drawing on established vocal pedagogy. Recommended further learning:

- **Video:** [*What Voice Type Am I? — Complete Vocal Range Test*](https://youtu.be/_fr6Fk4qIp0) by Aussie Vocal Coach, and [*How To Find Your Vocal Range & Sing in the Right Key*](https://youtu.be/grMJpG5UKbo) by Singeo
- **Books:** *Set Your Voice Free* (Roger Love), *The Contemporary Singer* and *Vocal Workouts for the Contemporary Singer* (Anne Peckham, Berklee Press), *Complete Vocal Technique* (Cathrine Sadolin), *Singing for the Stars* (Seth Riggs), *The Structure of Singing* (Richard Miller)

Oris is not affiliated with any of the creators, artists or authors mentioned. Song references are for listening study only and link out to YouTube.

Vocal-health guidance in the app is educational, not medical advice. See a laryngologist (ENT) about persistent hoarseness or pain.

## License

[MIT](LICENSE) © 2026 InFynnity8
