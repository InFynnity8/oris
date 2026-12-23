'use client';
/**
 * The mobile app's screens, wrapped for the App Router. Each route page renders one of these,
 * so the web app shows exactly the same screens as the phone app.
 */
import { Suspense, type ComponentType } from 'react';

import Home from '@/app/(tabs)/index';
import Learn from '@/app/(tabs)/learn';
import Profile from '@/app/(tabs)/profile';
import Studio from '@/app/(tabs)/studio';
import Lesson from '@/app/lesson/[id]';
import Library from '@/app/library';
import Module from '@/app/module/[id]';
import Onboarding from '@/app/onboarding';
import Quiz from '@/app/quiz/[id]';
import EarTraining from '@/app/tools/ear-training';
import Harmony from '@/app/tools/harmony';
import Metronome from '@/app/tools/metronome';
import Piano from '@/app/tools/piano';
import RangeTest from '@/app/tools/range-test';
import Riffs from '@/app/tools/riffs';
import Tuner from '@/app/tools/tuner';
import Warmups from '@/app/tools/warmups';
import Tour from '@/app/tour';

const wrap = (C: ComponentType) =>
  function ScreenRoute() {
    return (
      <Suspense fallback={null}>
        <C />
      </Suspense>
    );
  };

export const HomeScreen = wrap(Home);
export const LearnScreen = wrap(Learn);
export const StudioScreen = wrap(Studio);
export const ProfileScreen = wrap(Profile);
export const LessonScreen = wrap(Lesson);
export const ModuleScreen = wrap(Module);
export const QuizScreen = wrap(Quiz);
export const LibraryScreen = wrap(Library);
export const OnboardingScreen = wrap(Onboarding);
export const TourScreen = wrap(Tour);
export const TunerScreen = wrap(Tuner);
export const MetronomeScreen = wrap(Metronome);
export const RangeTestScreen = wrap(RangeTest);
export const WarmupsScreen = wrap(Warmups);
export const EarTrainingScreen = wrap(EarTraining);
export const PianoScreen = wrap(Piano);
export const HarmonyScreen = wrap(Harmony);
export const RiffsScreen = wrap(Riffs);
