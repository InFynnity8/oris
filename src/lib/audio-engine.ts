/**
 * Bridges the offline synthesizer to expo-audio: renders events to WAV,
 * caches the file (by content key) and plays it through a small pool of
 * players so quick successive taps (e.g. on the piano) can overlap.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { encodeWav, renderEvents, type SynthEvent } from './synth';

const uriCache = new Map<string, string>();
let configured = false;

export async function configureAudio() {
  if (configured) return;
  configured = true;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: true, // tuner & range test listen while reference tones play
      interruptionMode: 'duckOthers',
    });
  } catch {
    configured = false;
  }
}

function writeWav(key: string, bytes: Uint8Array): string {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/wav' }));
    return url;
  }
  const file = new File(Paths.cache, `oris-${key}.wav`);
  if (file.exists) file.delete();
  file.create();
  file.write(bytes);
  return file.uri;
}

/** Renders (or returns cached) audio for a set of events. */
export function renderToUri(key: string, events: SynthEvent[], length?: number): string {
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const hit = uriCache.get(safeKey);
  if (hit) return hit;
  const uri = writeWav(safeKey, encodeWav(renderEvents(events, length)));
  uriCache.set(safeKey, uri);
  return uri;
}

/* ------------------------------------------------------------------ */

const POOL_SIZE = 4;
const pool: AudioPlayer[] = [];
let cursor = 0;

function nextPlayer(): AudioPlayer {
  if (pool.length < POOL_SIZE) {
    const p = createAudioPlayer(null);
    pool.push(p);
    return p;
  }
  cursor = (cursor + 1) % POOL_SIZE;
  return pool[cursor];
}

/** Fire-and-forget playback of a short sound (piano key, interval, chord). */
export function playOneShot(key: string, events: SynthEvent[]) {
  void configureAudio();
  const uri = renderToUri(key, events);
  const p = nextPlayer();
  p.replace({ uri });
  p.seekTo(0).catch(() => {});
  p.play();
  return p;
}

export function stopAllOneShots() {
  for (const p of pool) {
    try {
      p.pause();
    } catch {}
  }
}
