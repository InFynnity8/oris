import type { Module } from './types';

export const STYLE_MODULES: Module[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'riffs-runs',
    title: 'Riffs & Runs',
    subtitle: 'Pentatonics, blues notes and clean agility',
    icon: 'git-branch-outline',
    level: 'intermediate',
    lessons: [
      {
        id: 'what-are-runs',
        title: 'What Are Riffs & Runs?',
        level: 'intermediate',
        minutes: 6,
        summary: 'Fast melodic ornaments on one syllable — the signature of gospel, R&B and soul singing.',
        sections: [
          {
            heading: 'Riff vs run',
            body: 'A run is a quick sequence of notes moving mostly in one direction (usually down a scale). A riff is a short melodic figure or turn — often circling a note. In practice, singers use the words interchangeably.',
          },
          {
            heading: 'The golden rule',
            body: 'Slow first, fast last. Every run is just a melody played fast — if you cannot sing it slowly with every note in tune, speed will only make it messy.',
          },
          {
            heading: 'Serve the song',
            body: 'The best gospel singers use runs to express emotion and lift the moment, not to show off. One clean, well-placed run beats ten random ones.',
          },
        ],
        songs: [
          { title: 'Balm in Gilead', artist: 'Karen Clark Sheard', focus: 'Legendary, intricate gospel runs.' },
          { title: 'Break Every Chain', artist: 'Tasha Cobbs Leonard', focus: 'Powerful, controlled runs over the repeated chorus.' },
        ],
      },
      {
        id: 'pentatonic-foundation',
        title: 'The Pentatonic Foundation',
        level: 'intermediate',
        minutes: 10,
        summary: 'The 5-note scale behind most gospel runs. Learn it in every key.',
        sections: [
          {
            heading: 'Major pentatonic',
            body: 'Scale degrees 1–2–3–5–6. No 4th or 7th, so nothing clashes — every note sounds "right" over the chord. Descending from the octave (8–6–5–3–2–1) is the single most common gospel run.',
          },
          {
            heading: 'Minor pentatonic',
            body: 'Degrees 1–♭3–4–5–♭7. Darker and bluesier. In a major key, singing minor pentatonic from the 6th degree gives you the same notes as the major pentatonic — a useful trick.',
          },
          {
            heading: 'Drill',
            body: 'Use the Pentatonic Run Drill: first at half-speed on separate "ha"s, then legato on "ah", then at full speed. Watch the Tuner: each note should register.',
          },
        ],
        exercises: ['penta-run'],
        tool: { id: 'riffs', label: 'Riff Builder' },
      },
      {
        id: 'blue-notes',
        title: 'Blue Notes & the Gospel Scale',
        level: 'advanced',
        minutes: 10,
        summary: 'The ♭3, ♭5 and ♭7 give gospel runs their bite and soul.',
        sections: [
          {
            heading: 'The ♭3 in major',
            body: 'Adding a ♭3 to the major pentatonic gives the "major blues" scale: 1–2–♭3–3–5–6. Sliding ♭3 → 3 is the most characteristic sound in gospel singing.',
          },
          {
            heading: 'The blues scale',
            body: '1–♭3–4–♭5–5–♭7. The ♭5 is a passing note — touch it on the way through, never land on it.',
          },
        ],
        exercises: ['gospel-turn', 'blues-run'],
        tool: { id: 'riffs', label: 'Practice blue-note runs' },
      },
      {
        id: 'building-runs',
        title: 'Building Runs from Cells',
        level: 'advanced',
        minutes: 12,
        summary: 'Break complex runs into 3–4 note "cells" and chain them together.',
        sections: [
          {
            heading: 'Cells',
            body: 'A cell is a small group of notes like 3–2–1 or 5–6–5–3. Long runs are usually 2–4 cells joined together. Learn cells as vocabulary, like words in a language.',
          },
          {
            heading: 'Method',
            body: '1) Transcribe: slow a recording down and find the notes on the Piano. 2) Sing cell by cell at 50% speed with the Metronome. 3) Join cells. 4) Raise the tempo 5 BPM at a time.',
          },
          {
            heading: 'Rhythm grid',
            body: 'Lock runs to 16ths or sextuplets against the beat. A run that starts on a strong beat and lands on the next strong beat always sounds intentional.',
          },
        ],
        tool: { id: 'metronome', label: 'Slow practice with Metronome' },
        songs: [
          { title: 'Encourage Yourself', artist: 'Donald Lawrence & The Tri-City Singers', focus: 'Lead runs built from short repeating cells.' },
          { title: 'I Love the Lord', artist: 'Whitney Houston (The Preacher\'s Wife)', focus: 'Tasteful, connected melismas.' },
        ],
      },
      {
        id: 'agility',
        title: 'Agility & Clean Execution',
        level: 'pro',
        minutes: 10,
        summary: 'Speed with accuracy: keeping runs light, in tune and free of tension.',
        sections: [
          {
            heading: 'Lighten up',
            body: 'Heavy voices can\'t move fast. Reduce volume and weight for fast passages; add power only on the landing note.',
          },
          {
            heading: 'Vowel choice',
            body: 'Run on open vowels like "ah", "oh" and "yeah". Avoid closed vowels ("ee") until the run is solid.',
          },
          {
            heading: 'Aspirated vs legato',
            body: 'Practice runs with a tiny "h" on each note (aspirated) to check accuracy, then remove it for smooth legato.',
          },
        ],
        exercises: ['blues-run', 'gospel-turn'],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'gospel-technique',
    title: 'Gospel Vocal Technique',
    subtitle: 'Tone, belt, mix, vibrato, grit and dynamics',
    icon: 'sparkles-outline',
    level: 'intermediate',
    lessons: [
      {
        id: 'tone-resonance',
        title: 'Tone & Resonance',
        level: 'intermediate',
        minutes: 8,
        summary: 'Shape a warm, ringing gospel tone using resonance rather than force.',
        sections: [
          {
            heading: 'Forward placement',
            body: 'Feel buzz in the lips, nose and cheekbones ("the mask"). Humming and "ng" exercises find it. A forward tone carries over a band without pushing.',
          },
          {
            heading: 'Space',
            body: 'Lift the soft palate as if starting a yawn. That space gives warmth and depth — balance it with forward ring for the classic gospel sound.',
          },
        ],
        exercises: ['hum-3', 'mum-octave-repeat'],
      },
      {
        id: 'belting',
        title: 'Belting Safely',
        level: 'advanced',
        minutes: 10,
        summary: 'The powerful, speech-like high sound of gospel climaxes — without shredding your voice.',
        sections: [
          {
            heading: 'What a healthy belt is',
            body: 'A belt is a bright, forward, speech-like sound with strong fold closure and efficient breath — not shouting. It should feel exciting, not painful.',
          },
          {
            heading: 'Building it',
            body: 'Start with a call: "Hey!" across a room. Notice how bright and easy it is. Sing short phrases on "hey" or "yeah" at that same energy, moving up by semitones with the "Nay" exercise.',
            bullets: ['Keep the vowel a little wider ("eh"/"ah")', 'Lots of breath energy, but no throat squeeze', 'Stop immediately if you feel scratching or pain'],
          },
          {
            heading: 'Mix vs belt',
            body: 'Above your belt ceiling, shift into mix. Many famous "belted" notes are actually a strong, bright mix.',
          },
        ],
        exercises: ['nay-arpeggio'],
        songs: [{ title: 'Victory', artist: 'Yolanda Adams', focus: 'Powerful, healthy belted climaxes.' }],
      },
      {
        id: 'vibrato',
        title: 'Vibrato',
        level: 'intermediate',
        minutes: 8,
        summary: 'A natural, even oscillation of pitch that comes from a relaxed, supported voice.',
        sections: [
          {
            heading: 'Natural vibrato',
            body: 'Healthy vibrato appears when the voice is free: roughly 5–7 cycles per second and a quarter to half tone wide. You can see it as a gentle wave on the Tuner\'s pitch trail.',
          },
          {
            heading: 'Straight tone vs vibrato',
            body: 'Gospel style often starts a long note straight and releases into vibrato at the end. Practise holding a note straight for 2 beats, then letting it bloom.',
          },
        ],
        tool: { id: 'tuner', label: 'See your vibrato on the Tuner' },
        exercises: ['messa-di-voce'],
      },
      {
        id: 'grit-rasp',
        title: 'Grit, Growl & Rasp (Safely)',
        level: 'pro',
        minutes: 10,
        summary: 'Gospel\'s raw edge comes from the structures above the vocal folds — never from damaging the folds themselves.',
        sections: [
          {
            heading: 'Where grit comes from',
            body: 'Healthy distortion uses the false folds and surrounding tissue vibrating lightly over a clean, supported tone. If it hurts or leaves you hoarse, stop — you are using your true folds incorrectly.',
          },
          {
            heading: 'Learn it gradually',
            body: 'Start with a growl sound at low volume (like a playful dog growl), add a little to the start of a word, then release into clean tone. Use it as seasoning on a few words, not entire songs.',
          },
          {
            heading: 'Get coaching',
            body: 'Distortion is best learned with a qualified coach in person who can hear whether you are doing it safely.',
          },
        ],
      },
      {
        id: 'dynamics',
        title: 'Dynamics & Building a Song',
        level: 'advanced',
        minutes: 8,
        summary: 'Start small, build to the peak, and bring the room with you.',
        sections: [
          {
            heading: 'The arc',
            body: 'Gospel songs are journeys: an intimate verse, a stronger chorus, a modulation or bridge, then the vamp where intensity peaks. If you start at 100%, you have nowhere to go.',
          },
          {
            heading: 'Tools of intensity',
            body: 'Volume, register (going up), rhythmic density (more words and runs), grit, and repeating a phrase with growing conviction.',
          },
        ],
        exercises: ['messa-di-voce'],
        songs: [{ title: 'Goodness of God', artist: 'CeCe Winans', focus: 'A masterclass in restraint, then build.' }],
      },
      {
        id: 'diction',
        title: 'Vowels, Diction & Vowel Modification',
        level: 'advanced',
        minutes: 8,
        summary: 'Sing words clearly while keeping vowels open on high notes.',
        sections: [
          {
            heading: 'Sing on the vowel',
            body: 'Sustain the vowel, put consonants quickly at the end. "Grace" is sung "grehhhh-ce", not "grayyyy-ce".',
          },
          {
            heading: 'Modification',
            body: 'As you go higher, gently narrow or darken vowels ("ee" → "ih", "ah" → "uh") to keep the throat open. Listeners still hear the word.',
          },
        ],
        exercises: ['nine-tone'],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'adlibs',
    title: 'Ad-libs & Vamps',
    subtitle: 'Improvise, lead the vamp and take the church higher',
    icon: 'flash-outline',
    level: 'advanced',
    lessons: [
      {
        id: 'adlib-basics',
        title: 'Ad-lib Fundamentals',
        level: 'advanced',
        minutes: 10,
        summary: 'Improvised phrases sung over or between the choir\'s lines.',
        sections: [
          {
            heading: 'Find the safe notes',
            body: 'The notes of the current chord (especially 1, 3 and 5) and the pentatonic scale of the key are always safe. Start there.',
          },
          {
            heading: 'Leave space',
            body: 'Ad-libs live in the gaps. When the choir sings, you rest or sing softly; when they pause, you answer. Call and response is the heart of gospel.',
          },
          {
            heading: 'Use the words',
            body: 'Repeat and personalise the lyric — "He did it! Oh, He did it for me!" Testimony-style phrases connect more than random runs.',
          },
        ],
        songs: [
          { title: 'Nobody Greater', artist: 'VaShawn Mitchell', focus: 'Lead ad-libs over a repeating choir vamp.' },
          { title: 'Every Praise', artist: 'Hezekiah Walker', focus: 'Call-and-response energy.' },
        ],
      },
      {
        id: 'vamps',
        title: 'Leading a Vamp',
        level: 'advanced',
        minutes: 10,
        summary: 'Vamps repeat a short section so the leader can build intensity and the congregation can respond.',
        sections: [
          {
            heading: 'Structure',
            body: 'A vamp is a short (2–4 bar) repeated chord progression with a choir hook. It usually builds through stages: hook → modulation (key change up a half or whole step) → bigger ad-libs → climax → resolution.',
          },
          {
            heading: 'Leading',
            body: 'Feed the choir the next line just before they sing it ("Say it again!"), signal changes with your hand, and watch the music director. Keep it rhythmic and confident.',
          },
          {
            heading: 'Know when to end',
            body: 'Read the room. When the energy peaks, bring it home rather than dragging on.',
          },
        ],
        tool: { id: 'harmony', label: 'Practise over a vamp progression' },
        songs: [
          { title: 'Withholding Nothing', artist: 'William McDowell', focus: 'A worship vamp that builds slowly and patiently.' },
          { title: 'I Need You to Survive', artist: 'Hezekiah Walker', focus: 'Congregational vamp with spoken and sung leading.' },
        ],
      },
      {
        id: 'adlib-vocabulary',
        title: 'Building Ad-lib Vocabulary',
        level: 'pro',
        minutes: 12,
        summary: 'Transcribe, borrow and personalise the phrases of the greats.',
        sections: [
          {
            heading: 'Transcribe',
            body: 'Pick a 2-second ad-lib from a recording, slow it down, find the notes on the Piano and sing it perfectly in time. Do this weekly.',
          },
          {
            heading: 'Make it yours',
            body: 'Change the rhythm, the words or the ending note. After a few months you\'ll have a personal library of ad-libs ready in any key.',
          },
          {
            heading: 'Listen widely',
            body: 'Study American gospel and African worship alike — the call-and-response traditions of West African praise are a rich source of rhythmic, joyful ad-libs.',
          },
        ],
        songs: [
          { title: 'Imela', artist: 'Nathaniel Bassey', focus: 'Worship ad-libs over a gentle vamp.' },
          { title: 'Adom', artist: 'Diana Hamilton', focus: 'Ghanaian gospel phrasing and lead ad-libs.' },
          { title: 'Way Maker', artist: 'Sinach', focus: 'Simple, repeated congregational hooks for ad-libs.' },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'harmony',
    title: 'Harmony & Choir',
    subtitle: 'SATB, 3-part gospel stacks and blend',
    icon: 'people-outline',
    level: 'intermediate',
    lessons: [
      {
        id: 'satb',
        title: 'SATB & the Gospel 3-Part Stack',
        level: 'intermediate',
        minutes: 10,
        summary: 'How choir parts are voiced — and why gospel often uses Soprano/Alto/Tenor.',
        sections: [
          {
            heading: 'SATB',
            body: 'Soprano, Alto, Tenor and Bass each sing a note of the chord. Classical and hymn arrangements usually use all four.',
          },
          {
            heading: 'Gospel SAT',
            body: 'Contemporary gospel choirs often stack three close parts: sopranos on top, altos in the middle and tenors underneath (but high in their range). The voices sit close together, creating that dense, powerful sound.',
          },
          {
            heading: 'Typical positions',
            body: 'On a major chord, the melody is often in the soprano with altos a 3rd below and tenors a 3rd below that. Harmony Lab lets you hear each part alone.',
          },
        ],
        tool: { id: 'harmony', label: 'Open Harmony Lab' },
      },
      {
        id: 'singing-thirds',
        title: 'Singing in 3rds',
        level: 'intermediate',
        minutes: 8,
        summary: 'The most common harmony: a 3rd above or below the melody, following the key.',
        sections: [
          {
            heading: 'Follow the scale',
            body: 'A harmony a 3rd above the melody moves in parallel — if the melody goes 1–2–3, the harmony goes 3–4–5. Stay inside the key: some 3rds are major, some minor.',
          },
          {
            heading: 'Practice',
            body: 'Play a slow scale on the Piano and sing a 3rd above each note. Then try a simple hymn melody.',
          },
        ],
        tool: { id: 'piano', label: 'Practise on the Piano' },
      },
      {
        id: 'blend',
        title: 'Blend & Holding Your Part',
        level: 'advanced',
        minutes: 8,
        summary: 'Sounding like one voice as a section — and not being pulled to the melody.',
        sections: [
          {
            heading: 'Blend',
            body: 'Match vowels, volume and vibrato with your section. Listen more than you sing. If you can hear yourself above everyone, you\'re too loud.',
          },
          {
            heading: 'Holding your part',
            body: 'Practise your part alone until it\'s automatic, then with the melody playing. In Harmony Lab, solo your part, then play the full chord and keep singing.',
          },
        ],
        tool: { id: 'harmony', label: 'Drill your part' },
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'stage',
    title: 'Stage & Leadership',
    subtitle: 'Mic technique, presence and leading worship',
    icon: 'star-outline',
    level: 'advanced',
    lessons: [
      {
        id: 'mic-technique',
        title: 'Microphone Technique',
        level: 'advanced',
        minutes: 8,
        summary: 'The mic is part of your instrument. Use distance to control dynamics.',
        sections: [
          {
            heading: 'Distance',
            body: 'For soft passages keep the mic 2–5 cm from your mouth. For big notes, pull back 10–20 cm so you don\'t distort the system. Learn this so the sound engineer doesn\'t have to chase you.',
          },
          {
            heading: 'Angle & grip',
            body: 'Point the mic at your mouth, not your chin. Hold the body, not the grille — covering the grille changes the tone and causes feedback.',
          },
          {
            heading: 'Monitors',
            body: 'Ask for enough of yourself and the keys in your monitor or in-ears. If you can\'t hear yourself, you\'ll oversing and go sharp.',
          },
        ],
      },
      {
        id: 'stage-presence',
        title: 'Stage Presence & Nerves',
        level: 'advanced',
        minutes: 8,
        summary: 'Communicate the message — confidence comes from preparation.',
        sections: [
          {
            heading: 'Prepare',
            body: 'Know the song so well you could sing it in your sleep: lyrics, key, breaths, the intro length and how it ends.',
          },
          {
            heading: 'Nerves',
            body: 'Slow breathing (4 in, 8 out) calms your nervous system. Channel adrenaline into energy. Focus on the message and the people, not on yourself.',
          },
          {
            heading: 'Connect',
            body: 'Look up and out. Your face and posture should tell the same story as the lyrics.',
          },
        ],
      },
      {
        id: 'leading-worship',
        title: 'Leading Worship',
        level: 'pro',
        minutes: 10,
        summary: 'Guiding a congregation is different from performing for an audience.',
        sections: [
          {
            heading: 'Choose singable keys',
            body: 'The congregation can\'t sing as high as you can. Pick keys where most people can join, and save your high ad-libs for over the top.',
          },
          {
            heading: 'Lead clearly',
            body: 'Give the next line before it comes, use simple hand cues for the band (e.g. numbers for chords or "again"), and keep transitions smooth.',
          },
          {
            heading: 'Sensitivity',
            body: 'Know when to sing and when to let the congregation carry the song. Silence and simplicity can be powerful.',
          },
        ],
        songs: [
          { title: 'Made a Way', artist: 'Travis Greene', focus: 'Congregational leading with energy and clarity.' },
          { title: 'Intentional', artist: 'Travis Greene', focus: 'A singable melody leaving space for the church.' },
        ],
      },
      {
        id: 'band-communication',
        title: 'Working with the Band',
        level: 'pro',
        minutes: 7,
        summary: 'Keys, numbers and signals — speak the musicians\' language.',
        sections: [
          {
            heading: 'Basics',
            body: 'Know your key, tempo (BPM) and song form. Hand signals: number of fingers for the chord or section, fist to end, circular motion to repeat, thumb up for a modulation.',
          },
          {
            heading: 'Rehearsal etiquette',
            body: 'Arrive warmed up, bring your keys list, and communicate changes clearly and early.',
          },
        ],
        tool: { id: 'metronome', label: 'Find your song\'s tempo' },
      },
    ],
  },
];
