import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

import { configureAudio, playSource, renderToUri } from '@/lib/audio-engine';
import type { SynthEvent } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

/**
 * Plays a rendered synth track (warm-up, metronome bar, chord loop) through
 * a single managed expo-audio player.
 */
export function useTrackPlayer() {
  const player = useAudioPlayer(null, { updateInterval: 50 });
  const status = useAudioPlayerStatus(player);
  const play = useCallback(
    (key: string, events: SynthEvent[], opts: { length?: number; loop?: boolean; from?: number } = {}) => {
      void configureAudio();
      // renderToUri caches by key, so replaying the same track never re-renders it.
      try {
        playSource(player, renderToUri(key, events, opts.length), { from: opts.from, loop: opts.loop });
      } catch (e) {
        console.warn('[oris] could not play track', e);
      }
    },
    [player],
  );

  const stop = useCallback(() => {
    player.pause();
    player.seekTo(0).catch(() => {});
  }, [player]);

  return { player, status, play, stop, playing: status.playing, currentTime: status.currentTime };
}

/** Accumulates active practice time while `active` is true and logs whole minutes. */
export function usePracticeTimer(active: boolean) {
  const { dispatch } = useAppStore();
  const ms = useRef(0);
  const since = useRef<number | null>(null);

  useEffect(() => {
    if (active) since.current = Date.now();
    else if (since.current) {
      ms.current += Date.now() - since.current;
      since.current = null;
    }
  }, [active]);

  useEffect(
    () => () => {
      if (since.current) ms.current += Date.now() - since.current;
      const minutes = Math.round(ms.current / 60000);
      if (minutes >= 1) dispatch({ type: 'logPractice', minutes });
    },
    [dispatch],
  );
}
