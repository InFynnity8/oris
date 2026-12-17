import { useAudioPlayer, useAudioPlayerStatus, type AudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef } from 'react';

import { configureAudio, renderToUri } from '@/lib/audio-engine';
import type { SynthEvent } from '@/lib/synth';
import { useAppStore } from '@/state/app-store';

/** Imperative setup of the native player, kept outside React's render model. */
function configurePlayer(player: AudioPlayer, uri: string | null, loop: boolean) {
  if (uri) player.replace({ uri });
  player.loop = loop;
}

/**
 * Plays a rendered synth track (warm-up, metronome bar, chord loop) through
 * a single managed expo-audio player.
 */
export function useTrackPlayer() {
  const player = useAudioPlayer(null, { updateInterval: 50 });
  const status = useAudioPlayerStatus(player);
  const loadedKey = useRef<string | null>(null);

  const load = useCallback(
    (key: string, events: SynthEvent[], opts: { length?: number; loop?: boolean } = {}) => {
      void configureAudio();
      const uri = loadedKey.current !== key ? renderToUri(key, events, opts.length) : null;
      loadedKey.current = key;
      configurePlayer(player, uri, !!opts.loop);
    },
    [player],
  );

  const play = useCallback(
    (key: string, events: SynthEvent[], opts: { length?: number; loop?: boolean; from?: number } = {}) => {
      load(key, events, opts);
      player.seekTo(opts.from ?? 0).catch(() => {});
      player.play();
    },
    [load, player],
  );

  const stop = useCallback(() => {
    player.pause();
    player.seekTo(0).catch(() => {});
  }, [player]);

  return { player, status, play, stop, load, playing: status.playing, currentTime: status.currentTime };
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
