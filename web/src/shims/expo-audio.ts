'use client';
/**
 * expo-audio on the Web Audio API.
 *
 * - Players decode the app's rendered WAV (blob URLs) once and play them through one shared
 *   AudioContext, which is unlocked on the first tap so later sounds (quiz prompts, metronome)
 *   play without a fresh gesture, including on iPhone.
 * - On iOS the audio session is set to "playback" so the ring/silent switch doesn't mute practice.
 * - useAudioStream feeds microphone frames (float32) to the pitch detector.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';

type Nav = Navigator & { audioSession?: { type: string } };

let ctx: AudioContext | null = null;
let recording = false;

function setSession(type: 'playback' | 'play-and-record' | 'auto') {
  try {
    const s = (navigator as Nav).audioSession;
    if (s) s.type = type;
  } catch {}
}

export function audioContext(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

if (typeof window !== 'undefined') {
  setSession('playback');
  const unlock = () => {
    const c = audioContext();
    // A silent one-sample buffer fully unlocks output on older iOS.
    const b = c.createBuffer(1, 1, 22050);
    const s = c.createBufferSource();
    s.buffer = b;
    s.connect(c.destination);
    s.start(0);
    if (c.state === 'running') {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchend', unlock, true);
    }
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  window.addEventListener('touchend', unlock, true);
  // Coming back to a backgrounded tab: browsers may have suspended the context.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && ctx?.state !== 'running') ctx?.resume().catch(() => {});
  });
}

const decoded = new Map<string, Promise<AudioBuffer>>();
function load(uri: string): Promise<AudioBuffer> {
  let p = decoded.get(uri);
  if (!p) {
    p = fetch(uri)
      .then((r) => r.arrayBuffer())
      .then((buf) => audioContext().decodeAudioData(buf));
    p.catch(() => decoded.delete(uri));
    decoded.set(uri, p);
  }
  return p;
}

/* ------------------------------------------------------------------ */
/* Player                                                              */
/* ------------------------------------------------------------------ */

export type AudioStatus = {
  id: number;
  isLoaded: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  didJustFinish: boolean;
  loop: boolean;
  isBuffering: boolean;
};

type Source = { uri: string } | string | number | null;

let nextId = 1;

export class AudioPlayer {
  readonly id = nextId++;
  loop = false;
  volume = 1;
  private buffer: AudioBuffer | null = null;
  private uri: string | null = null;
  private node: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private startedAt = 0;
  private offset = 0;
  private finished = false;
  private wantPlay = false;
  private ticker: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(s: AudioStatus) => void>();
  private snapshot: AudioStatus;

  constructor(
    source: Source = null,
    private updateInterval = 250,
  ) {
    this.snapshot = this.compute();
    if (source) this.replace(source);
  }

  get isLoaded() {
    return !!this.buffer;
  }
  get playing() {
    return !!this.node;
  }
  get duration() {
    return this.buffer?.duration ?? 0;
  }
  get currentTime() {
    if (!this.node || !this.buffer) return this.offset;
    const t = audioContext().currentTime - this.startedAt + this.offset;
    return this.loop ? t % this.buffer.duration : Math.min(t, this.buffer.duration);
  }

  replace(source: Source) {
    this.stopNode();
    this.buffer = null;
    this.offset = 0;
    this.finished = false;
    const uri = typeof source === 'string' ? source : source && typeof source === 'object' ? source.uri : null;
    this.uri = uri;
    this.emit();
    if (!uri) return;
    load(uri)
      .then((b) => {
        if (this.uri !== uri) return;
        this.buffer = b;
        // play() was called before the sound finished loading: start it now. Checked before
        // emitting, because a status listener may itself call play() on load.
        const pending = this.wantPlay;
        this.emit();
        if (pending && !this.node) this.play();
      })
      .catch((e) => console.warn('[oris] could not decode audio', e));
  }

  play() {
    this.wantPlay = true;
    if (!this.buffer) return;
    this.stopNode();
    const c = audioContext();
    if (this.offset >= this.buffer.duration) this.offset = 0;
    const node = c.createBufferSource();
    node.buffer = this.buffer;
    node.loop = this.loop;
    const gain = c.createGain();
    gain.gain.value = this.volume;
    node.connect(gain).connect(c.destination);
    // A hair of scheduling slack avoids clipping the first transient.
    const when = c.currentTime + 0.01;
    node.start(when, this.offset);
    this.startedAt = when;
    this.node = node;
    this.gain = gain;
    this.finished = false;
    node.onended = () => {
      if (this.node !== node) return;
      this.node = null;
      this.offset = 0;
      this.finished = true;
      this.wantPlay = false;
      this.emit();
      this.finished = false;
      this.stopTicker();
    };
    this.startTicker();
    this.emit();
  }

  pause() {
    this.wantPlay = false;
    if (this.node) this.offset = this.currentTime;
    this.stopNode();
    this.emit();
  }

  async seekTo(seconds: number) {
    const was = !!this.node;
    this.stopNode();
    this.offset = Math.max(0, seconds);
    if (was) this.play();
    else this.emit();
  }

  addListener(event: 'playbackStatusUpdate', fn: (s: AudioStatus) => void) {
    void event;
    this.listeners.add(fn);
    return { remove: () => this.listeners.delete(fn) };
  }

  remove() {
    this.stopNode();
    this.listeners.clear();
  }
  release() {
    this.remove();
  }

  /** Stable snapshot for useSyncExternalStore. */
  getStatus = () => this.snapshot;
  subscribe = (fn: () => void) => {
    const sub = this.addListener('playbackStatusUpdate', fn);
    return () => sub.remove();
  };

  private stopNode() {
    const n = this.node;
    this.node = null;
    if (n) {
      n.onended = null;
      try {
        n.stop();
      } catch {}
      n.disconnect();
      this.gain?.disconnect();
    }
    this.stopTicker();
  }
  private startTicker() {
    this.stopTicker();
    this.ticker = setInterval(() => this.emit(), this.updateInterval);
  }
  private stopTicker() {
    if (this.ticker) clearInterval(this.ticker);
    this.ticker = null;
  }
  private compute(): AudioStatus {
    return {
      id: this.id,
      isLoaded: this.isLoaded,
      playing: this.playing,
      currentTime: this.currentTime,
      duration: this.duration,
      didJustFinish: this.finished,
      loop: this.loop,
      isBuffering: !!this.uri && !this.buffer,
    };
  }
  private emit() {
    this.snapshot = this.compute();
    for (const l of [...this.listeners]) l(this.snapshot);
  }
}

export function createAudioPlayer(source: Source = null, options?: { updateInterval?: number }) {
  return new AudioPlayer(source, options?.updateInterval);
}

export function useAudioPlayer(source: Source = null, options?: { updateInterval?: number }) {
  const [player] = useState(() => new AudioPlayer(source, options?.updateInterval));
  useEffect(() => () => player.remove(), [player]);
  return player;
}

export function useAudioPlayerStatus(player: AudioPlayer): AudioStatus {
  return useSyncExternalStore(player.subscribe, player.getStatus, player.getStatus);
}

export async function setAudioModeAsync(mode: { allowsRecording?: boolean; [k: string]: unknown }) {
  recording = !!mode.allowsRecording;
  setSession(recording ? 'play-and-record' : 'playback');
}

export async function setIsAudioActiveAsync() {}

/* ------------------------------------------------------------------ */
/* Microphone                                                          */
/* ------------------------------------------------------------------ */

export type PermissionResponse = { granted: boolean; status: 'granted' | 'denied' | 'undetermined'; canAskAgain: boolean };

export async function requestRecordingPermissionsAsync(): Promise<PermissionResponse> {
  if (!navigator.mediaDevices?.getUserMedia) {
    return { granted: false, status: 'denied', canAskAgain: false };
  }
  // The actual prompt appears when the stream starts; report "granted" unless already blocked.
  try {
    const p = await navigator.permissions?.query({ name: 'microphone' as PermissionName });
    if (p?.state === 'denied') return { granted: false, status: 'denied', canAskAgain: false };
  } catch {}
  return { granted: true, status: 'granted', canAskAgain: true };
}
export const getRecordingPermissionsAsync = requestRecordingPermissionsAsync;

export type AudioStreamBuffer = { data: ArrayBuffer; sampleRate: number; channels: number; timestamp?: number };

type StreamOptions = { sampleRate?: number; channels?: number; encoding?: 'float32' | 'int16'; onBuffer?: (b: AudioStreamBuffer) => void };

class MicStream {
  private media: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private proc: ScriptProcessorNode | null = null;
  private sink: GainNode | null = null;
  private handler: ((b: AudioStreamBuffer) => void) | undefined;
  /** Receives each microphone frame. */
  setHandler(fn: ((b: AudioStreamBuffer) => void) | undefined) {
    this.handler = fn;
  }

  async start() {
    this.stop();
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({
        // Raw voice: the browser's speech processing smears pitch.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 },
      });
    } catch (e) {
      const name = e instanceof Error ? e.name : '';
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        throw new Error('Microphone access is needed to hear you sing. Allow it in your browser settings.');
      }
      throw new Error('Could not start the microphone.');
    }
    const c = audioContext();
    await c.resume().catch(() => {});
    this.media = media;
    this.source = c.createMediaStreamSource(media);
    // ScriptProcessor is deprecated but universally supported (incl. iOS Safari) and needs no worklet file.
    this.proc = c.createScriptProcessor(2048, 1, 1);
    this.proc.onaudioprocess = (ev) => {
      const ch = ev.inputBuffer.getChannelData(0);
      const copy = new Float32Array(ch.length);
      copy.set(ch);
      this.handler?.({ data: copy.buffer, sampleRate: c.sampleRate, channels: 1, timestamp: ev.playbackTime });
    };
    // Keep the processor running without echoing the mic to the speaker.
    this.sink = c.createGain();
    this.sink.gain.value = 0;
    this.source.connect(this.proc);
    this.proc.connect(this.sink).connect(c.destination);
  }

  stop() {
    if (this.proc) this.proc.onaudioprocess = null;
    this.proc?.disconnect();
    this.source?.disconnect();
    this.sink?.disconnect();
    this.media?.getTracks().forEach((t) => t.stop());
    this.proc = null;
    this.source = null;
    this.sink = null;
    this.media = null;
  }
}

export function useAudioStream(options: StreamOptions) {
  const [stream] = useState(() => new MicStream());
  useEffect(() => {
    stream.setHandler(options.onBuffer);
  });
  useEffect(() => () => stream.stop(), [stream]);
  return { stream };
}

export const AudioModule = {};
export const RecordingPresets = { HIGH_QUALITY: {} };
