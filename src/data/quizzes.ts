/** Lesson quizzes. Some questions include audio (MIDI notes) played by the synth. */
export type QuizQuestion = {
  q: string;
  options: string[];
  answer: number;
  explain: string;
  audio?: { notes: number[]; together?: boolean };
};

const TF = ['True', 'False'];

export const QUIZZES: Record<string, QuizQuestion[]> = {
  /* Foundations */
  posture: [
    { q: 'Which is part of good singing posture?', options: ['Locked knees', 'Chin jutting forward', 'Shoulders relaxed down', 'Chest collapsed'], answer: 2, explain: 'Relaxed shoulders and a level chin keep the neck and larynx free.' },
    { q: 'When singing seated, you should…', options: ['Lean back into the chair', 'Sit forward with both feet flat', 'Cross your legs', 'Slouch to relax'], answer: 1, explain: 'Sit forward with feet flat. From the waist up it is the same as standing.' },
    { q: 'A pushed-forward head mainly strains the…', options: ['Knees', 'Larynx and neck', 'Diaphragm', 'Ears'], answer: 1, explain: 'Forward head posture tightens the neck muscles around the larynx.' },
  ],
  breathing: [
    { q: 'When you breathe correctly for singing, what expands?', options: ['Shoulders', 'Lower ribs, belly and back', 'Only the upper chest', 'Neck'], answer: 1, explain: 'Low breathing expands all around the waist as the diaphragm descends.' },
    { q: 'In the 4-4-8 exercise, the exhale lasts…', options: ['4 counts', '8 counts', '2 counts', '16 counts'], answer: 1, explain: 'Inhale 4, suspend 4, exhale on "sss" for 8, then extend over time.' },
    { q: 'A noisy, gasping inhale usually means…', options: ['Great support', 'A tight throat', 'Perfect pitch', 'More air'], answer: 1, explain: 'Silent inhales come from an open throat. Gasps mean tension.' },
  ],
  support: [
    { q: 'Breath support is best described as…', options: ['Pushing air hard', 'Controlling the release of air', 'Holding your breath', 'Squeezing the throat'], answer: 1, explain: 'Support means a steady, controlled release, leaning rather than pushing.' },
    { q: 'In staccato "Ha", each note should come from…', options: ['The throat', 'A small inward pulse of the belly', 'The jaw', 'The shoulders'], answer: 1, explain: 'The abdominal pulse drives each onset, not the throat.' },
    { q: 'Support helps notes stay steady and in tune.', options: TF, answer: 0, explain: 'Even airflow gives a stable pitch and tone.' },
  ],
  registers: [
    { q: 'The voice you normally speak with is…', options: ['Head voice', 'Falsetto', 'Chest voice', 'Whistle'], answer: 2, explain: 'Chest voice is your speaking register.' },
    { q: 'Mix voice is…', options: ['Pure chest pulled up high', 'A blend carrying power into higher notes', 'Only falsetto', 'Whispering'], answer: 1, explain: 'Mix blends chest-like power with head-voice ease.' },
    { q: 'The "break" between registers is called the…', options: ['Passaggio', 'Vibrato', 'Tessitura', 'Cadence'], answer: 0, explain: 'Passaggio means "passage", the transition zone.' },
  ],
  'vocal-health': [
    { q: 'Water reaches your vocal folds…', options: ['Instantly as you drink', 'Over hours via the body', 'Never', 'Only if warm'], answer: 1, explain: 'Hydration is systemic, so sip water all day.' },
    { q: 'Hoarseness lasting over two weeks should be…', options: ['Ignored', 'Sung through', 'Checked by an ENT', 'Fixed with louder singing'], answer: 2, explain: 'Persistent hoarseness needs a medical check.' },
    { q: 'During rehearsal run-throughs, pros often…', options: ['Sing full out every time', 'Mark (sing lightly)', 'Whisper', 'Skip warm-ups'], answer: 1, explain: 'Marking saves the voice for the real moment.' },
  ],

  /* Know your voice */
  'range-vs-tessitura': [
    { q: 'Tessitura is…', options: ['Every note you can make', 'Where your voice sounds best and feels easy', 'Your loudest note', 'A type of vibrato'], answer: 1, explain: 'Range is everything; tessitura is the comfort zone.' },
    { q: 'Range alone fully decides your voice type.', options: TF, answer: 1, explain: 'Timbre, weight and passaggio matter too.' },
    { q: 'Choosing a song key is mostly about matching the melody to your…', options: ['Tessitura', 'Shoe size', 'Speaking speed', 'Lowest growl'], answer: 0, explain: 'Keep the melody in your comfort zone.' },
  ],
  'six-voice-types': [
    { q: 'The lowest female voice type is…', options: ['Soprano', 'Mezzo-soprano', 'Contralto', 'Tenor'], answer: 2, explain: 'Contralto (alto) is the darkest, lowest female voice.' },
    { q: 'The most common male voice type is…', options: ['Bass', 'Baritone', 'Tenor', 'Countertenor'], answer: 1, explain: 'Most men are baritones.' },
    { q: 'Contemporary gospel choirs often sing in which three parts?', options: ['S-A-T', 'S-B-B', 'T-T-B', 'A-A-A'], answer: 0, explain: 'Soprano, Alto and Tenor, with the band covering the bass.' },
  ],
  'find-your-key': [
    { q: 'The song peaks 2 semitones above your comfortable top. You should…', options: ['Raise the key', 'Lower the key about 2 semitones', 'Sing louder', 'Use falsetto everywhere'], answer: 1, explain: 'Shift down by the difference, with a little headroom.' },
    { q: 'Why leave 1–2 semitones of headroom?', options: ['It sounds jazzier', 'Fatigue late in a long service', 'Band prefers it', 'No reason'], answer: 1, explain: 'Your voice tires; headroom keeps the top safe.' },
    { q: '"Take it a whole step down" means down…', options: ['1 semitone', '2 semitones', '5 semitones', 'An octave'], answer: 1, explain: 'A whole step equals two semitones.' },
  ],

  /* Warm-ups */
  'why-warm-up': [
    { q: 'Which comes FIRST in a good warm-up?', options: ['Fast runs', 'Belted high notes', 'Body & breath', 'The hardest song'], answer: 2, explain: 'Start low-effort (body, breath) and build up.' },
    { q: 'Oris warm-ups move the key by…', options: ['Semitones', 'Octaves', 'Random jumps', 'Fifths'], answer: 0, explain: 'Like a coach at the piano: up by semitones, then back down.' },
    { q: 'If a top repetition strains, you should…', options: ['Push through', 'Skip it', 'Sing louder', 'Hold your breath'], answer: 1, explain: 'Warm-ups should leave you ready, not tired.' },
  ],
  'warmups-female': [
    { q: 'Female voices commonly shift registers around…', options: ['E4–F♯4', 'C2', 'A1', 'C8'], answer: 0, explain: 'Around E4–F♯4, with sopranos also shifting near F5.' },
    { q: 'Which exercise best smooths the break?', options: ['NG siren', 'Shouting', 'Whispering', 'Holding breath'], answer: 0, explain: 'Sirens glide through the passaggio gently.' },
    { q: 'Lip trills are a low-strain exercise.', options: TF, answer: 0, explain: 'They balance breath and fold closure with little effort.' },
  ],
  'warmups-male': [
    { q: 'Male voices often strain near D4–F4 by…', options: ['Carrying too much chest weight up', 'Singing too softly', 'Breathing too low', 'Using vowels'], answer: 0, explain: 'Release weight as you climb.' },
    { q: '"Mum" octave repeats help keep the…', options: ['Larynx stable', 'Jaw clenched', 'Shoulders raised', 'Tongue stiff'], answer: 0, explain: 'Stable larynx means easier high notes.' },
    { q: 'A bratty "Nay" builds…', options: ['Mix voice', 'Growl', 'Whisper', 'Lower range only'], answer: 0, explain: 'Nay encourages a bright, connected mix.' },
  ],

  /* Theory */
  'notes-and-pitch': [
    { q: 'How many different notes are in one octave?', options: ['7', '8', '12', '10'], answer: 2, explain: '7 letter names plus 5 sharps/flats equals 12.' },
    { q: 'Which pair has NO black key between them?', options: ['C–D', 'E–F', 'F–G', 'A–B'], answer: 1, explain: 'E–F and B–C are natural semitones.' },
    { q: 'Middle C is written as…', options: ['C3', 'C4', 'C5', 'C1'], answer: 1, explain: 'Middle C = C4; A4 = 440 Hz.' },
  ],
  'major-scale-solfege': [
    { q: 'The major scale pattern is…', options: ['W-W-H-W-W-W-H', 'W-H-W-W-H-W-W', 'H-W-W-W-H-W-W', 'W-W-W-H-W-W-H'], answer: 0, explain: 'Whole-Whole-Half-Whole-Whole-Whole-Half.' },
    { q: 'In solfège, scale degree 5 is…', options: ['Fa', 'Sol', 'La', 'Mi'], answer: 1, explain: 'Do Re Mi Fa SOL La Ti.' },
    { q: 'Listen: is this a major scale going up?', options: ['Yes', 'No'], answer: 0, explain: 'That was C-D-E-F-G-A-B-C, the major scale.', audio: { notes: [60, 62, 64, 65, 67, 69, 71, 72] } },
  ],
  intervals: [
    { q: '"Amazing Grace" opens with which interval?', options: ['Major 3rd', 'Perfect 4th', 'Perfect 5th', 'Octave'], answer: 1, explain: '"A-ma-" is a perfect 4th.' },
    { q: 'Listen: name the interval.', options: ['Major 3rd', 'Perfect 5th', 'Octave', 'Major 2nd'], answer: 2, explain: 'Same note name, 12 semitones apart: an octave.', audio: { notes: [57, 69] } },
    { q: 'Listen: name the interval.', options: ['Perfect 5th', 'Minor 3rd', 'Major 2nd', 'Octave'], answer: 0, explain: 'The "Twinkle Twinkle" leap: a perfect 5th.', audio: { notes: [60, 67] } },
  ],
  chords: [
    { q: 'A triad is built from root, 3rd and…', options: ['4th', '5th', '6th', '7th'], answer: 1, explain: 'Stacked 3rds: root, 3rd, 5th.' },
    { q: 'In a major key, the 2, 3 and 6 chords are…', options: ['Major', 'Minor', 'Diminished', 'Augmented'], answer: 1, explain: '1, 4, 5 major; 2, 3, 6 minor; 7 diminished.' },
    { q: 'Listen: major or minor?', options: ['Major', 'Minor'], answer: 1, explain: 'The lowered 3rd gives the darker, minor sound.', audio: { notes: [57, 60, 64], together: true } },
  ],
  keys: [
    { q: 'Flats are added in which order?', options: ['F C G D A E B', 'B E A D G C F', 'C D E F G A B', 'A B C D E F G'], answer: 1, explain: 'BEADGCF, the reverse of the sharps.' },
    { q: 'With flats, the key is named by the…', options: ['First flat', 'Second-to-last flat', 'Last flat', 'Number of flats'], answer: 1, explain: 'E.g. B♭ E♭ A♭ → the key is E♭.' },
    { q: 'Gospel songs are very often in flat keys like A♭ and D♭.', options: TF, answer: 0, explain: 'A strong keyboard and horn tradition.' },
  ],

  /* Ear */
  'pitch-matching': [
    { q: 'On the Tuner, "in tune" means within about…', options: ['±10 cents', '±50 cents', '±1 semitone', '±1 octave'], answer: 0, explain: 'Green zone = within 10 cents.' },
    { q: 'Singing flat is often caused by…', options: ['Low energy / poor support', 'Too much breath support', 'Perfect posture', 'Hydration'], answer: 0, explain: 'Under-supported tone sags in pitch.' },
    { q: 'Listen: is the second note higher or lower?', options: ['Higher', 'Lower', 'Same'], answer: 0, explain: 'It went up a whole step.', audio: { notes: [62, 64] } },
  ],
  'interval-ear': [
    { q: 'Listen: name the interval.', options: ['Major 3rd', 'Perfect 4th', 'Major 6th', 'Minor 2nd'], answer: 0, explain: '"Oh when the Saints": a major 3rd.', audio: { notes: [60, 64] } },
    { q: 'Listen: name the interval.', options: ['Major 2nd', 'Perfect 5th', 'Octave', 'Major 6th'], answer: 3, explain: '"My Bon-nie": a major 6th.', audio: { notes: [60, 69] } },
    { q: 'Short daily practice beats long weekly sessions.', options: TF, answer: 0, explain: 'Consistency trains the ear fastest.' },
  ],
  'chord-colour': [
    { q: 'Which chord sounds smooth and soulful, very common in gospel?', options: ['Minor 7', 'Augmented', 'Diminished', 'Power chord'], answer: 0, explain: 'Minor 7 chords are everywhere in gospel.' },
    { q: 'Listen: what quality?', options: ['Major', 'Minor', 'Diminished'], answer: 0, explain: 'Bright and settled: major.', audio: { notes: [60, 64, 67], together: true } },
    { q: 'A dominant 7 chord sounds like it…', options: ['Wants to move/resolve', 'Is completely at rest', 'Is out of tune', 'Has no 3rd'], answer: 0, explain: 'Dominant 7 pulls toward the next chord.' },
  ],

  /* Rhythm */
  'pulse-and-beat': [
    { q: 'BPM stands for…', options: ['Beats per minute', 'Bars per measure', 'Breaths per minute', 'Bass per melody'], answer: 0, explain: 'Tempo is measured in beats per minute.' },
    { q: 'A slow worship ballad is typically around…', options: ['60–75 BPM', '150 BPM', '200 BPM', '20 BPM'], answer: 0, explain: 'Ballads sit roughly 60–75 BPM.' },
    { q: 'When clapping with a metronome, your clap should…', options: ['Disappear into the click', 'Come after the click', 'Be random', 'Be twice as fast'], answer: 0, explain: 'Locked in time, the clap and click become one.' },
  ],
  'two-and-four': [
    { q: 'In 4/4 gospel, people clap on beats…', options: ['1 and 3', '2 and 4', 'Every beat', 'Only 1'], answer: 1, explain: 'The backbeat: 2 and 4.' },
    { q: 'Which metronome accent practises the backbeat?', options: ['Beat 1', '2 & 4', 'None'], answer: 1, explain: 'Set Accent to "2 & 4".' },
    { q: 'The backbeat is the groove of most praise breaks.', options: TF, answer: 0, explain: 'Clap on 2 and 4 and feel the groove.' },
  ],
  subdivision: [
    { q: '"1 e & a" counts…', options: ['8th notes', 'Triplets', '16th notes', 'Whole notes'], answer: 2, explain: 'Four subdivisions per beat = 16ths.' },
    { q: 'Accenting the "&" creates…', options: ['Syncopation', 'Silence', 'Harmony', 'Vibrato'], answer: 0, explain: 'Off-beat accents are syncopation.' },
    { q: 'Clean runs are usually locked to a rhythmic grid.', options: TF, answer: 0, explain: '16ths, triplets or sextuplets.' },
  ],
  'twelve-eight': [
    { q: '12/8 has how many big beats per bar?', options: ['12', '4', '3', '6'], answer: 1, explain: 'Four big beats, each split into three.' },
    { q: 'The 12/8 feel is described as…', options: ['Rolling, swaying triplets', 'Straight and robotic', 'Waltz in 3', 'Silent'], answer: 0, explain: 'The classic church sway.' },
    { q: 'Which song is a classic slow gospel triplet feel?', options: ['Precious Lord, Take My Hand', 'A techno track', 'A march', 'A metronome test'], answer: 0, explain: 'Mahalia Jackson\'s classic recording.' },
  ],
  pocket: [
    { q: 'Singing slightly behind the beat feels…', options: ['Relaxed and soulful', 'Rushed', 'Robotic', 'Out of tune'], answer: 0, explain: 'Laid-back phrasing feels soulful.' },
    { q: 'Singing slightly ahead of the beat feels…', options: ['Urgent and excited', 'Sleepy', 'Classical', 'Silent'], answer: 0, explain: 'Pushing adds urgency.' },
    { q: 'Great singers always return to the pocket.', options: TF, answer: 0, explain: 'Feel can move, but time stays solid.' },
  ],

  /* Riffs & runs */
  'what-are-runs': [
    { q: 'The golden rule of runs is…', options: ['Fast first', 'Slow first, fast last', 'Loud first', 'Skip the notes'], answer: 1, explain: 'Accuracy first, then speed.' },
    { q: 'A run is mostly…', options: ['A fast scale-like sequence of notes', 'A long silent rest', 'A chord', 'A key change'], answer: 0, explain: 'Quick melodic movement on one syllable.' },
    { q: 'More runs always make a better performance.', options: TF, answer: 1, explain: 'One clean, well-placed run beats ten random ones.' },
  ],
  'pentatonic-foundation': [
    { q: 'Major pentatonic uses degrees…', options: ['1-2-3-5-6', '1-2-3-4-5', '1-3-5-7', '1-♭3-4-5-♭7'], answer: 0, explain: 'No 4 or 7, so nothing clashes.' },
    { q: 'Listen: which scale is this?', options: ['Major pentatonic', 'Chromatic', 'Blues'], answer: 0, explain: '5 notes: C D E G A C.', audio: { notes: [60, 62, 64, 67, 69, 72] } },
    { q: 'The most common gospel run descends…', options: ['8-6-5-3-2-1', '1-2-3-4-5', '1-♭5-1', '7-7-7'], answer: 0, explain: 'The major pentatonic, top down.' },
  ],
  'blue-notes': [
    { q: 'Sliding which note gives the classic gospel sound?', options: ['♭3 → 3', '4 → 5', '1 → 1', '6 → 7'], answer: 0, explain: 'The blue third resolving up.' },
    { q: 'In the blues scale, the ♭5 is a…', options: ['Passing note', 'Landing note', 'Root', 'Wrong note always'], answer: 0, explain: 'Touch it on the way through, never land on it.' },
    { q: 'The "major blues" scale adds which note to major pentatonic?', options: ['♭3', '♭7', '4', '♭2'], answer: 0, explain: '1-2-♭3-3-5-6.' },
  ],
  'building-runs': [
    { q: 'A "cell" is…', options: ['A small group of 3–4 notes', 'A whole song', 'A chord chart', 'A microphone'], answer: 0, explain: 'Long runs chain small cells.' },
    { q: 'When learning a run, increase the tempo by about…', options: ['5 BPM at a time', '50 BPM at once', 'Never', 'Double immediately'], answer: 0, explain: 'Small steps keep it clean.' },
    { q: 'Runs that start and land on strong beats sound intentional.', options: TF, answer: 0, explain: 'Rhythmic placement is key.' },
  ],
  agility: [
    { q: 'For fast passages you should…', options: ['Lighten the voice', 'Add maximum weight', 'Push more air', 'Close the vowel to "ee"'], answer: 0, explain: 'Heavy voices can\'t move fast.' },
    { q: 'Best vowels for learning runs are…', options: ['Open: ah, oh, yeah', 'Closed: ee', 'Consonants', 'Hums only'], answer: 0, explain: 'Open vowels let the voice move freely.' },
    { q: 'Aspirated practice (a tiny "h" per note) helps check…', options: ['Accuracy', 'Volume', 'Posture', 'Diction'], answer: 0, explain: 'Each note becomes audible and checkable.' },
  ],

  /* Technique */
  'tone-resonance': [
    { q: 'Forward placement is felt in the…', options: ['Lips, nose, cheekbones', 'Stomach', 'Knees', 'Back of the neck'], answer: 0, explain: 'The "mask" buzz.' },
    { q: 'Lifting the soft palate adds…', options: ['Warmth and space', 'Nasality', 'Strain', 'Breathiness'], answer: 0, explain: 'Like the start of a yawn.' },
    { q: 'A forward tone carries over a band without pushing.', options: TF, answer: 0, explain: 'Resonance does the work, not force.' },
  ],
  belting: [
    { q: 'A healthy belt feels like…', options: ['Bright, speech-like calling', 'Painful shouting', 'Whispering', 'Holding breath'], answer: 0, explain: 'Think "Hey!" across a room.' },
    { q: 'If belting scratches or hurts you should…', options: ['Stop immediately', 'Push harder', 'Sing higher', 'Ignore it'], answer: 0, explain: 'Never sing through pain.' },
    { q: 'Above your belt ceiling, shift into…', options: ['Mix', 'Silence', 'Growl', 'Lower key only'], answer: 0, explain: 'Many famous "belts" are a strong mix.' },
  ],
  vibrato: [
    { q: 'Healthy vibrato is roughly…', options: ['5–7 cycles per second', '1 per minute', '30 per second', 'Random'], answer: 0, explain: 'About 5–7 Hz, ¼–½ tone wide.' },
    { q: 'A common gospel approach on long notes is…', options: ['Straight tone, then release into vibrato', 'Wobble the whole time', 'Never use vibrato', 'Vibrato only on short notes'], answer: 0, explain: 'Hold straight, then let it bloom.' },
    { q: 'Vibrato appears naturally when the voice is free and supported.', options: TF, answer: 0, explain: 'It comes from relaxation, not force.' },
  ],
  'grit-rasp': [
    { q: 'Healthy grit comes from…', options: ['Structures above the vocal folds', 'Damaging the true folds', 'Shouting', 'Coughing'], answer: 0, explain: 'False folds and surrounding tissue, over a clean tone.' },
    { q: 'If grit leaves you hoarse, you should…', options: ['Stop', 'Do more', 'Sing louder', 'Drink coffee'], answer: 0, explain: 'Hoarseness means you are doing it wrong.' },
    { q: 'Grit is best used as…', options: ['Seasoning on a few words', 'On every note', 'Never in gospel', 'Only on whispers'], answer: 0, explain: 'A little goes a long way.' },
  ],
  dynamics: [
    { q: 'Starting a song at 100% intensity…', options: ['Leaves nowhere to go', 'Is ideal', 'Is required', 'Saves energy'], answer: 0, explain: 'Build the arc: small to big.' },
    { q: 'Which is NOT a tool of intensity?', options: ['Going up in register', 'More rhythmic density', 'Repeating with conviction', 'Singing out of tune'], answer: 3, explain: 'Intensity is controlled, not sloppy.' },
    { q: 'Messa di voce trains…', options: ['Dynamic control', 'Diction', 'Rhythm', 'Posture'], answer: 0, explain: 'Swelling soft to loud to soft on one note.' },
  ],
  diction: [
    { q: 'On a long note, sustain the…', options: ['Vowel', 'Consonant', 'Breath', 'Silence'], answer: 0, explain: 'Consonants go quickly at the end.' },
    { q: 'Vowel modification as you go higher means…', options: ['Gently narrowing/darkening vowels', 'Spreading the mouth wide', 'Removing vowels', 'Shouting'], answer: 0, explain: 'E.g. "ee" toward "ih" keeps the throat open.' },
    { q: 'Listeners still understand modified vowels.', options: TF, answer: 0, explain: 'Small changes keep words clear.' },
  ],

  /* Ad-libs */
  'adlib-basics': [
    { q: 'The safest ad-lib notes are…', options: ['Chord tones & key pentatonic', 'Random chromatic notes', 'The ♭5 only', 'Notes outside the key'], answer: 0, explain: '1, 3, 5 and the pentatonic always fit.' },
    { q: 'Ad-libs live…', options: ['In the gaps of the choir\'s lines', 'On top of every word', 'Only in verses', 'Before the song'], answer: 0, explain: 'Call and response.' },
    { q: 'Testimony-style phrases connect better than random runs.', options: TF, answer: 0, explain: 'Use and personalise the lyric.' },
  ],
  vamps: [
    { q: 'A vamp is…', options: ['A short repeated section to build intensity', 'The intro only', 'A key signature', 'A type of microphone'], answer: 0, explain: '2–4 bars repeated with a choir hook.' },
    { q: 'Vamps often build with a modulation…', options: ['Up a half or whole step', 'Down an octave', 'To a minor key always', 'Never'], answer: 0, explain: 'Key changes lift the energy.' },
    { q: 'As the leader, you should feed the choir the next line…', options: ['Just before they sing it', 'After they sing it', 'Never', 'In writing'], answer: 0, explain: 'Lead ahead of time.' },
  ],
  'adlib-vocabulary': [
    { q: 'The best way to grow ad-lib vocabulary is to…', options: ['Transcribe and personalise phrases', 'Only improvise randomly', 'Avoid listening', 'Copy forever without changes'], answer: 0, explain: 'Borrow, then make it yours.' },
    { q: 'Changing rhythm, words or ending note helps make a lick…', options: ['Yours', 'Wrong', 'Illegal', 'Slower'], answer: 0, explain: 'Personalising creates your style.' },
    { q: 'African worship traditions are a rich source of call-and-response ad-libs.', options: TF, answer: 0, explain: 'Listen widely: Nathaniel Bassey, Diana Hamilton and more.' },
  ],

  /* Harmony */
  satb: [
    { q: 'SATB stands for…', options: ['Soprano Alto Tenor Bass', 'Solo Alto Treble Baritone', 'Sing All The Beats', 'Soprano Alto Treble Bass'], answer: 0, explain: 'The four classic choir parts.' },
    { q: 'In gospel 3-part stacks, the parts sit…', options: ['Close together', 'Octaves apart', 'All in unison', 'Randomly'], answer: 0, explain: 'Close voicing creates the dense gospel sound.' },
    { q: 'Listen: how many different notes are in this chord?', options: ['2', '3', '4'], answer: 1, explain: 'Three notes: the SAT stack.', audio: { notes: [64, 67, 72], together: true } },
  ],
  'singing-thirds': [
    { q: 'If the melody goes 1-2-3, a 3rd above goes…', options: ['3-4-5', '1-2-3', '5-6-7', '2-3-4'], answer: 0, explain: 'Parallel motion, two scale steps up.' },
    { q: 'Harmony in 3rds should stay…', options: ['Inside the key', 'Always major 3rds', 'Always minor 3rds', 'Chromatic'], answer: 0, explain: 'Some 3rds are major, some minor.' },
    { q: 'Listen: is this a 3rd?', options: ['Yes', 'No'], answer: 0, explain: 'C to E: a major 3rd.', audio: { notes: [60, 64], together: true } },
  ],
  blend: [
    { q: 'If you can hear yourself above your whole section, you are…', options: ['Too loud', 'Perfect', 'Too quiet', 'Flat'], answer: 0, explain: 'Blend means one voice.' },
    { q: 'For blend, match your section\'s…', options: ['Vowels, volume and vibrato', 'Clothes', 'Height', 'Microphones'], answer: 0, explain: 'Shape the sound together.' },
    { q: 'To hold your part, first practise it…', options: ['Alone until automatic', 'Only with the melody', 'Never', 'Faster'], answer: 0, explain: 'Solo it, then add the others.' },
  ],

  /* Stage */
  'mic-technique': [
    { q: 'For big notes, move the mic…', options: ['Away (10–20 cm)', 'Closer', 'Behind you', 'Keep it fixed'], answer: 0, explain: 'Distance controls dynamics.' },
    { q: 'Holding the mic by the grille…', options: ['Changes tone and causes feedback', 'Improves sound', 'Is standard', 'Makes it louder safely'], answer: 0, explain: 'Hold the body, not the grille.' },
    { q: 'If you can\'t hear yourself, you tend to…', options: ['Oversing and go sharp', 'Sing perfectly', 'Whisper', 'Go silent'], answer: 0, explain: 'Ask for more monitor.' },
  ],
  'stage-presence': [
    { q: 'Confidence on stage comes mostly from…', options: ['Preparation', 'Luck', 'Volume', 'Costume'], answer: 0, explain: 'Know the song inside out.' },
    { q: 'A calming breathing pattern is…', options: ['4 in, 8 out', 'Rapid panting', 'Holding for 60 s', 'Breathing only through the mouth fast'], answer: 0, explain: 'Long exhales calm the nervous system.' },
    { q: 'Your face and posture should tell the same story as the lyrics.', options: TF, answer: 0, explain: 'Communicate the message.' },
  ],
  'leading-worship': [
    { q: 'When leading a congregation, choose keys that…', options: ['Most people can sing', 'Show off your top note', 'Are as high as possible', 'Change every line'], answer: 0, explain: 'Congregations can\'t sing as high as you.' },
    { q: 'A good worship leader sometimes…', options: ['Lets the congregation carry the song', 'Never stops singing', 'Ignores the band', 'Changes key randomly'], answer: 0, explain: 'Space can be powerful.' },
    { q: 'Giving the next line early helps people follow.', options: TF, answer: 0, explain: 'Lead clearly.' },
  ],
  'band-communication': [
    { q: 'A fist hand signal usually means…', options: ['End', 'Repeat', 'Go up', 'Faster'], answer: 0, explain: 'Fist = cut / end.' },
    { q: 'Before rehearsal you should know your song\'s…', options: ['Key, tempo and form', 'Lighting cues only', 'Nothing', 'Ticket price'], answer: 0, explain: 'Bring your keys list too.' },
    { q: 'Holding up fingers often shows…', options: ['The chord number or section', 'Your age', 'How tired you are', 'The volume'], answer: 0, explain: 'Nashville numbers on the fly.' },
  ],
};
