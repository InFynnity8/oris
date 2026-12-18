/**
 * Bridges the offline synthesizer to expo-audio: renders events to WAV,
 * caches the file (by content key) and plays it through a small pool of
 * players so quick successive taps (e.g. on the piano) can overlap.
 */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import { encodeWav, renderEvents, type SynthEvent } from './synth';

const uriCache = new Map<string, string>();
let configured = false;
let recording = false;

async function applyMode() {
  await setAudioModeAsync({
    playsInSilentMode: true,
    // Only enable the record session while the mic is actually in use: on iOS a
    // play-and-record session can send output to the quiet earpiece.
    allowsRecording: recording,
    shouldRouteThroughEarpiece: false,
    // Short practice sounds mix with other audio instead of requesting audio focus,
    // so a notification or another app can never pause them mid-phrase.
    interruptionMode: 'mixWithOthers',
    shouldPlayInBackground: false,
  });
}

export async function configureAudio() {
  if (configured) return;
  configured = true;
  try {
    await applyMode();
  } catch {
    configured = false;
  }
}

/** Switches the audio session in and out of recording mode (tuner, range test). */
export async function setRecordingEnabled(on: boolean) {
  if (recording === on && configured) return;
  recording = on;
  configured = true;
  try {
    await applyMode();
  } catch {}
}

const loadedUri = new WeakMap<AudioPlayer, string>();

/**
 * Plays `uri` on `player`, waiting for a newly replaced source to finish loading
 * first. Calling play() straight after replace() is sometimes dropped on Android,
 * which made sounds silently fail.
 */
export function playSource(player: AudioPlayer, uri: string, opts: { from?: number; loop?: boolean } = {}) {
  const from = opts.from ?? 0;
  player.loop = !!opts.loop;
  if (loadedUri.get(player) === uri && player.isLoaded) {
    player
      .seekTo(from)
      .catch(() => {})
      .finally(() => player.play());
    return;
  }
  loadedUri.set(player, uri);
  player.replace({ uri });
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    sub.remove();
    clearTimeout(fallback);
    if (from > 0) player.seekTo(from).catch(() => {});
    player.play();
  };
  const sub = player.addListener('playbackStatusUpdate', (status) => {
    if (status.isLoaded) start();
  });
  // Safety net in case the loaded event was emitted before we subscribed.
  const fallback = setTimeout(start, 700);
}

function writeWav(key: string, bytes: Uint8Array): string {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'audio/wav' }));
    return url;
  }
  // Android may clear the cache directory at any time, so (re)create our folder on
  // every write, and fall back to app storage if the cache can't be written.
  let lastError: unknown;
  for (const base of [Paths.cache, Paths.document]) {
    try {
      const dir = new Directory(base, 'oris-audio');
      if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
      const file = new File(dir, `${key}.wav`);
      file.create({ intermediates: true, overwrite: true });
      file.write(bytes);
      return file.uri;
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Could not write audio');
}

function stillOnDisk(uri: string) {
  if (Platform.OS === 'web') return true;
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}

/** Renders (or returns cached) audio for a set of events. */
export function renderToUri(key: string, events: SynthEvent[], length?: number): string {
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const hit = uriCache.get(safeKey);
  // A cached sound whose file was cleared by the OS is rendered again instead of playing silence.
  if (hit && stillOnDisk(hit)) return hit;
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
  try {
    const uri = renderToUri(key, events);
    const p = nextPlayer();
    playSource(p, uri);
    return p;
  } catch (e) {
    console.warn('[oris] could not play sound', e);
    return null;
  }
}

export function stopAllOneShots() {
  for (const p of pool) {
    try {
      p.pause();
    } catch {}
  }
}
