import type { Module } from './types';

export const VIDEO_RANGE_TEST = {
  title: 'What Voice Type Am I? — Complete Vocal Range Test',
  author: 'Aussie Vocal Coach',
  kind: 'video' as const,
  url: 'https://youtu.be/_fr6Fk4qIp0',
  note: 'Sing along to find your lowest and highest notes, then compare with the Oris Range Test.',
};

export const VIDEO_FIND_RANGE = {
  title: 'How To Find Your Vocal Range & Sing in the Right Key',
  author: 'Singeo',
  kind: 'video' as const,
  url: 'https://youtu.be/grMJpG5UKbo',
  note: 'Great explanation of range vs. comfortable key — essential before choosing song keys.',
};

export const CORE_MODULES: Module[] = [
  /* ---------------------------------------------------------------- */
  {
    id: 'foundations',
    title: 'Vocal Foundations',
    subtitle: 'Posture, breath, support and a healthy voice',
    icon: 'body-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'posture',
        title: 'Posture & Alignment',
        level: 'beginner',
        minutes: 5,
        summary: 'Your body is the instrument. Good alignment lets breath and sound move freely.',
        sections: [
          {
            heading: 'The singer\'s stance',
            body: 'Stand with feet hip-width apart, weight balanced slightly forward. Knees soft, never locked. Imagine a string lifting the crown of your head while your shoulders melt down your back.',
            bullets: ['Chin level — not jutting forward or tucked', 'Chest comfortably lifted (not puffed)', 'Arms loose by your sides', 'Jaw relaxed and unclenched'],
          },
          {
            heading: 'Why it matters',
            body: 'A collapsed chest restricts the ribs; a pushed-forward head strains the larynx. Every high note you struggle with will get easier when the neck is free. Choir singers who sit should sit forward on the chair with both feet flat — the same alignment from the waist up.',
          },
          {
            heading: 'Quick check',
            body: 'Stand against a wall: heels, backside, shoulder blades and the back of your head lightly touching. Step away and keep that line — that is your singing posture.',
          },
        ],
        tips: ['Check posture in a mirror for your first two weeks.', 'Tension creeps back under pressure — re-check before big notes.'],
      },
      {
        id: 'breathing',
        title: 'Diaphragmatic Breathing',
        level: 'beginner',
        minutes: 8,
        summary: 'Low, expansive breathing is the engine behind every long phrase in gospel music.',
        sections: [
          {
            heading: 'Breathe low, not high',
            body: 'When you inhale, the diaphragm drops and the lower ribs, belly and back expand. If your shoulders rise, you are breathing too high — that breath is shallow and creates neck tension.',
          },
          {
            heading: 'Exercise: the 4-4-8',
            body: 'Inhale silently through the nose for 4 counts, feeling the waist expand all the way around. Suspend for 4 counts (without locking the throat). Exhale on a steady "sss" for 8 counts. Over the weeks, extend the exhale to 12, 16 and 20 counts. Use the Metronome at 60 BPM.',
          },
          {
            heading: 'Breathing in songs',
            body: 'Mark your breath points before you sing a song. In gospel ballads, phrases are long and the climax is often near the end — plan breaths so you never arrive at the big note empty.',
          },
        ],
        tips: ['Lie on your back with a book on your belly — watch it rise as you inhale.', 'Silent inhales are efficient inhales; a gasp means a tight throat.'],
        tool: { id: 'metronome', label: 'Open Metronome at 60 BPM' },
        songs: [{ title: 'Total Praise', artist: 'Richard Smallwood', focus: 'Long sustained lines and the final "Amen" — pure breath control.' }],
      },
      {
        id: 'support',
        title: 'Breath Support (Appoggio)',
        level: 'beginner',
        minutes: 8,
        summary: 'Support is controlling the release of air — not pushing it. It\'s what makes a note steady, strong and in tune.',
        sections: [
          {
            heading: 'What support really is',
            body: 'After a low breath, the goal is to keep the ribs expanded and let the abdominal wall release air gradually. Think "lean" — a gentle, steady engagement around the waist — rather than squeezing.',
          },
          {
            heading: 'Exercise: hissing and counting',
            body: 'Take a low breath and hiss on "sss" for as long as you can with an even sound. Then count aloud "1, 2, 3…" on one breath at speaking volume. Both should feel steady from first to last.',
          },
          {
            heading: 'Support on pitch',
            body: 'Sing the Staccato "Ha" warm-up. Each note should come from a small inward pulse of the belly, not from the throat. This is the same muscle action behind gospel shouts and accents.',
          },
        ],
        exercises: ['staccato-ha', 'lip-trill-5'],
      },
      {
        id: 'registers',
        title: 'Chest, Head & Mixed Voice',
        level: 'beginner',
        minutes: 10,
        summary: 'Understand your registers so you can move through your range without cracking.',
        sections: [
          {
            heading: 'Chest voice',
            body: 'The voice you speak with. Feels like vibration in the chest. Strong and full in the lower and middle range — the foundation of gospel singing.',
          },
          {
            heading: 'Head voice & falsetto',
            body: 'Lighter, higher sound felt in the head and face. Falsetto is airy and disconnected; head voice is more connected and clear. Gospel singers use both — falsetto for tender colour, head voice for clean high notes.',
          },
          {
            heading: 'Mix',
            body: 'A blend that carries chest-like power up into the higher range without strain. Most powerful gospel "high notes" are mixed or belted with good technique — not pure chest pulled up. "Nay" and "NG" exercises build mix.',
          },
          {
            heading: 'The break (passaggio)',
            body: 'The area where the voice wants to flip between registers. Everyone has one. Sirens and lip trills teach the muscles to hand over smoothly.',
          },
        ],
        exercises: ['ng-siren', 'nay-arpeggio'],
        songs: [{ title: 'I Smile', artist: 'Kirk Franklin', focus: 'Lead and choir moving between chest and bright mix.' }],
      },
      {
        id: 'vocal-health',
        title: 'Vocal Health & Hydration',
        level: 'beginner',
        minutes: 6,
        summary: 'Protect your instrument so you can sing for decades — especially with long services and rehearsals.',
        sections: [
          {
            heading: 'Daily habits',
            body: 'Your vocal folds are covered by a thin mucus layer that needs systemic hydration.',
            bullets: [
              'Drink water steadily through the day — it takes hours to reach the folds',
              'Steam inhalation (plain hot water) before and after heavy singing',
              'Sleep 7–9 hours; fatigue shows up in the voice first',
              'Limit shouting over noise, clearing your throat and whispering',
            ],
          },
          {
            heading: 'Warning signs',
            body: 'Hoarseness lasting more than two weeks, pain when singing, sudden loss of high notes or a persistent "breathy" voice should be checked by an ENT or laryngologist. Never sing through pain.',
          },
          {
            heading: 'Service-day strategy',
            body: 'Warm up before rehearsal, mark (sing lightly) during run-throughs, save full voice for the moment, and cool down afterwards. Avoid dairy-heavy or very spicy food right before singing if they cause you mucus or reflux.',
          },
        ],
        exercises: ['cool-down-sigh'],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'know-your-voice',
    title: 'Know Your Voice',
    subtitle: 'Range, the 6 voice types and your ideal keys',
    icon: 'mic-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'range-vs-tessitura',
        title: 'Range vs Tessitura',
        level: 'beginner',
        minutes: 6,
        summary: 'Your range is every note you can make; your tessitura is where you sound your best.',
        sections: [
          {
            heading: 'Range',
            body: 'From your lowest to highest usable note. It grows with training but it isn\'t what decides your voice type alone.',
          },
          {
            heading: 'Tessitura',
            body: 'The zone where your voice feels easy and sounds its best. Songs that sit inside your tessitura can be sung for a whole service without fatigue. Choosing a key is about matching the song\'s melody to your tessitura.',
          },
          {
            heading: 'Other clues',
            body: 'Coaches also listen to timbre (dark or bright), weight, and where your passaggio sits. The Oris Range Test gives you a strong starting point; a coach can refine it.',
          },
        ],
        tool: { id: 'range', label: 'Take the Range Test' },
        resources: [VIDEO_RANGE_TEST, VIDEO_FIND_RANGE],
      },
      {
        id: 'six-voice-types',
        title: 'The 6 Voice Types',
        level: 'beginner',
        minutes: 8,
        summary: 'Soprano, Mezzo-Soprano, Contralto, Tenor, Baritone and Bass — what makes each unique.',
        sections: [
          {
            heading: 'Female voices',
            body: 'Soprano (≈C4–C6) is bright and soaring. Mezzo-Soprano (≈A3–A5) has a rich, colourful middle. Contralto (≈F3–F5) is the darkest, weightiest female voice.',
          },
          {
            heading: 'Male voices',
            body: 'Tenor (≈C3–C5) is the highest common male voice. Baritone (≈A2–A4) is the most common: full in the middle. Bass (≈E2–E4) is the lowest and darkest.',
          },
          {
            heading: 'Gospel reality',
            body: 'Gospel choirs often use three parts — Soprano, Alto, Tenor — with men singing tenor (sometimes up high) and the bass covered by the band. Know your classical type, but be ready to sing where the arrangement needs you.',
          },
        ],
        tool: { id: 'range', label: 'Find your voice type' },
        resources: [VIDEO_RANGE_TEST],
      },
      {
        id: 'find-your-key',
        title: 'Finding Your Key',
        level: 'intermediate',
        minutes: 8,
        summary: 'Transpose songs so the melody sits in your sweet spot — the secret of effortless-sounding leads.',
        sections: [
          {
            heading: 'Find the song\'s extremes',
            body: 'Identify the lowest and highest notes of the melody (including the vamp and ad-libs you plan). Compare them with your range from the Range Test.',
          },
          {
            heading: 'Shift the key',
            body: 'If the highest note is above your comfortable top, move the key down by that many semitones. Leave 1–2 semitones of headroom: adrenaline on stage helps, but so does fatigue at the end of a long service.',
          },
          {
            heading: 'Talk to your band',
            body: 'Tell your keys player the key by name (e.g. "Ab") and in numbers if they use the Nashville system ("take it a whole step down"). Keep a list of your keys for every song you lead.',
          },
        ],
        resources: [VIDEO_FIND_RANGE],
        tool: { id: 'piano', label: 'Check notes on the Piano' },
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'warmups',
    title: 'Warm-ups by Voice Type',
    subtitle: 'Guided piano warm-ups fitted to your range',
    icon: 'flame-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'why-warm-up',
        title: 'Why & How to Warm Up',
        level: 'beginner',
        minutes: 5,
        summary: 'A 10–15 minute warm-up prepares the muscles, breath and ear — and prevents injury.',
        sections: [
          {
            heading: 'The order',
            body: 'Body (stretch shoulders, neck, jaw) → Breath (hiss, lip trills) → Resonance (humming) → Range (sirens, arpeggios) → Agility (runs) → Songs. Low effort first, then build.',
          },
          {
            heading: 'Fitted to your voice',
            body: 'Oris starts each exercise in a key that suits your voice type and climbs by semitones, then comes back down — exactly the way a coach plays warm-ups at the piano. Set your voice type in the Range Test or Profile.',
          },
          {
            heading: 'Stop rules',
            body: 'If something hurts or strains, skip the top repetitions. Warm-ups should leave you feeling ready, not tired.',
          },
        ],
        tool: { id: 'warmups', label: 'Start today\'s routine' },
        exercises: ['lip-trill-5', 'hum-3'],
      },
      {
        id: 'warmups-female',
        title: 'Soprano, Mezzo & Alto Routine',
        level: 'beginner',
        minutes: 12,
        summary: 'Exercises keyed for female voices — focus on a connected chest-to-head transition.',
        sections: [
          {
            heading: 'Focus areas',
            body: 'Female voices usually have a register shift around E4–F♯4. Sopranos also navigate a second shift near F5. Lip trills and "NG" sirens through these areas build a seamless sound.',
          },
          {
            heading: 'Routine',
            body: 'Lip trills (2 min) → Humming (1 min) → NG sirens (2 min) → "Nay" arpeggios (3 min) → Pentatonic runs (2 min) → Sigh cool-down.',
          },
        ],
        exercises: ['lip-trill-5', 'hum-3', 'ng-siren', 'nay-arpeggio', 'penta-run'],
        tool: { id: 'warmups', label: 'Open Warm-up Player' },
      },
      {
        id: 'warmups-male',
        title: 'Tenor, Baritone & Bass Routine',
        level: 'beginner',
        minutes: 12,
        summary: 'Exercises keyed for male voices — focus on releasing weight as you climb.',
        sections: [
          {
            heading: 'Focus areas',
            body: 'Male voices tend to carry too much chest weight upward, causing strain near D4–F4. "Mum" and "Nay" help keep the larynx stable and the sound bright as you rise.',
          },
          {
            heading: 'Routine',
            body: 'Lip trills (2 min) → Staccato "Ha" (1 min) → NG sirens (2 min) → "Mum" octave repeats (2 min) → "Nay" arpeggios (3 min) → Sigh cool-down.',
          },
        ],
        exercises: ['lip-trill-5', 'staccato-ha', 'ng-siren', 'mum-octave-repeat', 'nay-arpeggio'],
        tool: { id: 'warmups', label: 'Open Warm-up Player' },
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'theory',
    title: 'Music Theory for Singers',
    subtitle: 'Notes, scales, keys, chords & the Nashville numbers',
    icon: 'musical-notes-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'notes-and-pitch',
        title: 'Notes, Pitch & the Keyboard',
        level: 'beginner',
        minutes: 8,
        summary: 'The 12 notes of Western music, and why the piano is a singer\'s best map.',
        sections: [
          {
            heading: 'The musical alphabet',
            body: 'Music uses seven letter names: A B C D E F G, repeating in every octave. Between most of them are sharps (♯) and flats (♭) — the black keys. That makes 12 different notes per octave.',
          },
          {
            heading: 'Semitones and tones',
            body: 'A semitone (half step) is the smallest distance: one key to the very next key, black or white. A tone (whole step) is two semitones. E–F and B–C are semitones with no black key between.',
          },
          {
            heading: 'Octave numbers',
            body: 'Middle C is C4. A4 (440 Hz) is the standard tuning reference. Notes in the Tuner are labelled this way, e.g. "G3" or "E♭5".',
          },
        ],
        tool: { id: 'piano', label: 'Explore the Piano' },
      },
      {
        id: 'major-scale-solfege',
        title: 'The Major Scale & Solfège',
        level: 'beginner',
        minutes: 8,
        summary: 'Do–Re–Mi and scale numbers: how singers name the notes in any key.',
        sections: [
          {
            heading: 'The pattern',
            body: 'Every major scale follows Whole–Whole–Half–Whole–Whole–Whole–Half. Starting on C gives the white keys; starting anywhere else needs sharps or flats.',
          },
          {
            heading: 'Movable Do & numbers',
            body: 'Solfège (Do Re Mi Fa Sol La Ti) and numbers (1–7) name notes by their role in the key, not their letter. "Sing the 3" means the same thing in every key — perfect for harmony parts.',
          },
          {
            heading: 'Gospel tip',
            body: 'Most gospel musicians think in numbers. When the music director says "tenors on the 5, altos on the 3", you\'ll know exactly where to go.',
          },
        ],
        exercises: ['lip-trill-5'],
      },
      {
        id: 'intervals',
        title: 'Intervals',
        level: 'intermediate',
        minutes: 10,
        summary: 'The distance between two notes. Hearing intervals is the foundation of harmony and sight-singing.',
        sections: [
          {
            heading: 'Reference songs',
            body: 'Link each interval to a melody you know.',
            bullets: [
              'Major 2nd — "Happy Birthday" (Hap-py)',
              'Major 3rd — "Oh When the Saints" (Oh when)',
              'Perfect 4th — "Amazing Grace" (A-ma)',
              'Perfect 5th — "Twinkle Twinkle" (Twin-kle twin-kle)',
              'Major 6th — "My Bonnie Lies over the Ocean" (My Bon)',
              'Octave — "Somewhere Over the Rainbow" (Some-where)',
            ],
          },
          {
            heading: 'Practice',
            body: 'Use Ear Training → Intervals. Start with 3rds, 5ths and octaves — the intervals you\'ll use most in harmony.',
          },
        ],
        tool: { id: 'ear', label: 'Train intervals' },
      },
      {
        id: 'chords',
        title: 'Chords for Vocalists',
        level: 'intermediate',
        minutes: 10,
        summary: 'Triads, 7ths and the rich extended chords that give gospel its sound.',
        sections: [
          {
            heading: 'Triads',
            body: 'Stack two 3rds: root–3rd–5th. Major (bright) uses a major 3rd on the bottom; minor (darker) uses a minor 3rd. Choir harmony is usually each section singing one note of the chord.',
          },
          {
            heading: '7ths and beyond',
            body: 'Add another 3rd for a 7th chord. Gospel keys players add 9ths, 11ths and 13ths for warmth — as a singer, those colour notes are where beautiful ad-libs and harmonies live.',
          },
          {
            heading: 'Nashville numbers',
            body: 'In any major key: 1, 4 and 5 are major; 2, 3 and 6 are minor; 7 is diminished. The classic gospel progressions are 1–4–5, 2–5–1 and 1–6–2–5.',
          },
        ],
        tool: { id: 'harmony', label: 'Hear chords in Harmony Lab' },
      },
      {
        id: 'keys',
        title: 'Keys & Key Signatures',
        level: 'intermediate',
        minutes: 7,
        summary: 'Why gospel loves flat keys, and how to read a key signature quickly.',
        sections: [
          {
            heading: 'Sharps & flats order',
            body: 'Sharps are added in the order F C G D A E B; flats in B E A D G C F. The last sharp is the 7th of the key; the second-to-last flat names the key.',
          },
          {
            heading: 'Gospel keys',
            body: 'Gospel and worship songs are very often in flat keys — A♭, D♭, E♭, B♭ — partly because of keyboard and horn traditions. Get comfortable hearing and naming them.',
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'ear',
    title: 'Ear Training',
    subtitle: 'Pitch matching, intervals and chord colour',
    icon: 'ear-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'pitch-matching',
        title: 'Pitch Matching',
        level: 'beginner',
        minutes: 6,
        summary: 'Singing in tune starts with hearing a note and matching it exactly.',
        sections: [
          {
            heading: 'How to practice',
            body: 'Play a note on the Piano, hum it, then sing it on "ah". Open the Tuner and watch the needle: aim for green (within ±10 cents).',
          },
          {
            heading: 'Common problems',
            body: 'Singing flat is often low energy or poor support; singing sharp is often tension or over-blowing. Record yourself and listen back.',
          },
        ],
        tool: { id: 'tuner', label: 'Open the Tuner' },
      },
      {
        id: 'interval-ear',
        title: 'Hearing Intervals',
        level: 'intermediate',
        minutes: 10,
        summary: 'Recognise intervals by ear — the skill that lets you find your harmony part instantly.',
        sections: [
          {
            heading: 'Daily drill',
            body: 'Five minutes a day in Ear Training beats an hour once a week. Track your accuracy in Profile.',
          },
        ],
        tool: { id: 'ear', label: 'Start Ear Training' },
      },
      {
        id: 'chord-colour',
        title: 'Chord Colour: Major, Minor & 7ths',
        level: 'advanced',
        minutes: 10,
        summary: 'Hear the quality of a chord — essential for choosing ad-lib notes.',
        sections: [
          {
            heading: 'Listen for mood',
            body: 'Major sounds bright and settled; minor sounds sad or serious; dominant 7 sounds like it wants to move; major 7 sounds dreamy; minor 7 sounds smooth and soulful (very common in gospel).',
          },
        ],
        tool: { id: 'ear', label: 'Chord quality quiz' },
      },
    ],
  },

  /* ---------------------------------------------------------------- */
  {
    id: 'rhythm',
    title: 'Rhythm & Timing',
    subtitle: 'Pulse, subdivision, 12/8 and the gospel pocket',
    icon: 'pulse-outline',
    level: 'beginner',
    lessons: [
      {
        id: 'pulse-and-beat',
        title: 'Pulse, Beat & Tempo',
        level: 'beginner',
        minutes: 6,
        summary: 'Feel the steady heartbeat of the music before you sing a note.',
        sections: [
          {
            heading: 'Tempo',
            body: 'Measured in BPM (beats per minute). Slow worship ballads sit around 60–75 BPM; mid-tempo praise 90–110; up-tempo shouts 120–160+.',
          },
          {
            heading: 'Exercise',
            body: 'Set the Metronome to 80 BPM. Clap on each click, then speak a phrase of a song in rhythm, then sing it. Your clap should disappear into the click.',
          },
        ],
        tool: { id: 'metronome', label: 'Open Metronome' },
      },
      {
        id: 'two-and-four',
        title: 'Clapping on 2 & 4',
        level: 'beginner',
        minutes: 5,
        summary: 'Gospel and soul music lives on the backbeat. Feel beats 2 and 4.',
        sections: [
          {
            heading: 'The backbeat',
            body: 'In 4/4, count "1 2 3 4" and clap on 2 and 4. Switch the Metronome accent to "Backbeat" and sing over it. This is the groove of nearly every gospel praise break.',
          },
        ],
        tool: { id: 'metronome', label: 'Practice the backbeat' },
      },
      {
        id: 'subdivision',
        title: 'Subdivision & Syncopation',
        level: 'intermediate',
        minutes: 8,
        summary: 'Splitting the beat into 8ths, triplets and 16ths — the grid your runs sit on.',
        sections: [
          {
            heading: 'Counting',
            body: '8ths: "1 & 2 &". Triplets: "1-trip-let 2-trip-let". 16ths: "1 e & a". Runs that sound effortless are almost always locked to one of these grids.',
          },
          {
            heading: 'Syncopation',
            body: 'Accenting the off-beat ("&") creates push and excitement. Gospel phrasing often anticipates the beat — singing slightly before the downbeat.',
          },
        ],
        tool: { id: 'metronome', label: 'Metronome with subdivisions' },
      },
      {
        id: 'twelve-eight',
        title: 'The 12/8 Gospel Feel',
        level: 'intermediate',
        minutes: 8,
        summary: 'The rolling, swaying triplet feel of traditional gospel ballads and hymns.',
        sections: [
          {
            heading: 'What it is',
            body: 'Four big beats per bar, each divided into three: "ONE-two-three TWO-two-three…". It gives slow songs their sway and church-like lilt.',
          },
          {
            heading: 'Practice',
            body: 'Set the Metronome to 12/8 at about 55 BPM (dotted quarter). Sway on the big beats and sing a hymn over it.',
          },
        ],
        songs: [
          { title: 'Precious Lord, Take My Hand', artist: 'Mahalia Jackson', focus: 'Classic slow gospel triplet sway.' },
          { title: 'Never Would Have Made It', artist: 'Marvin Sapp', focus: 'Modern 12/8-style ballad phrasing.' },
        ],
        tool: { id: 'metronome', label: 'Try 12/8' },
      },
      {
        id: 'pocket',
        title: 'Singing in the Pocket',
        level: 'advanced',
        minutes: 7,
        summary: 'Behind, on, or ahead of the beat — controlling time feel for emotion.',
        sections: [
          {
            heading: 'Laid back vs pushing',
            body: 'Singing slightly behind the beat feels relaxed and soulful; slightly ahead feels urgent and excited. Great gospel leads move between both, but always return to the pocket.',
          },
        ],
        songs: [{ title: 'Shackles (Praise You)', artist: 'Mary Mary', focus: 'Tight rhythmic phrasing against a hip-hop gospel groove.' }],
      },
    ],
  },
];

