/**
 * Monophonic pitch detection tuned for the singing voice.
 *
 * Implements the YIN algorithm (de Cheveigné & Kawahara, 2002) with
 * parabolic interpolation. Input is decimated to ~16 kHz first, which keeps
 * the O(N·τ) difference function cheap enough to run on the JS thread at
 * 20+ frames per second while still covering E1 → C7.
 */

export type PitchResult = {
  freq: number; // Hz, 0 when unvoiced
  clarity: number; // 0..1 (1 - aperiodicity)
  rms: number; // signal level, 0..1
};

export type YinOptions = {
  sampleRate: number;
  minFreq?: number;
  maxFreq?: number;
  threshold?: number;
  /** Ignore frames quieter than this RMS. */
  silenceRms?: number;
};

const TARGET_RATE = 16000;

/** Averaging decimator (cheap anti-alias + rate reduction). */
export function decimate(input: Float32Array, sampleRate: number): { data: Float32Array; rate: number } {
  const factor = Math.max(1, Math.floor(sampleRate / TARGET_RATE));
  if (factor === 1) return { data: input, rate: sampleRate };
  const out = new Float32Array(Math.floor(input.length / factor));
  for (let i = 0; i < out.length; i++) {
    let sum = 0;
    const base = i * factor;
    for (let j = 0; j < factor; j++) sum += input[base + j];
    out[i] = sum / factor;
  }
  return { data: out, rate: sampleRate / factor };
}

export function rmsOf(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / Math.max(1, buf.length));
}

export function detectPitch(input: Float32Array, opts: YinOptions): PitchResult {
  const { minFreq = 60, maxFreq = 1400, threshold = 0.15, silenceRms = 0.01 } = opts;
  const rms = rmsOf(input);
  if (rms < silenceRms) return { freq: 0, clarity: 0, rms };

  const { data, rate } = decimate(input, opts.sampleRate);
  const tauMin = Math.max(2, Math.floor(rate / maxFreq));
  const tauMax = Math.min(Math.floor(rate / minFreq), Math.floor(data.length / 2));
  if (tauMax <= tauMin + 2) return { freq: 0, clarity: 0, rms };

  const W = data.length - tauMax;
  const diff = new Float32Array(tauMax + 1);

  // Step 2: difference function
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) {
      const d = data[i] - data[i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
  }

  // Step 3: cumulative mean normalised difference
  const cmnd = new Float32Array(tauMax + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    running += diff[tau];
    cmnd[tau] = running === 0 ? 1 : (diff[tau] * tau) / running;
  }

  // Step 4: absolute threshold — first dip below threshold, then walk to its minimum
  let tauEst = -1;
  for (let tau = tauMin; tau <= tauMax; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= tauMax && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEst = tau;
      break;
    }
  }
  if (tauEst === -1) {
    // No confident period: take the global minimum, but report low clarity
    let best = tauMin;
    for (let tau = tauMin + 1; tau <= tauMax; tau++) if (cmnd[tau] < cmnd[best]) best = tau;
    if (cmnd[best] > 0.35) return { freq: 0, clarity: 1 - cmnd[best], rms };
    tauEst = best;
  }

  // Step 5: parabolic interpolation
  let betterTau = tauEst;
  if (tauEst > 1 && tauEst < tauMax) {
    const s0 = cmnd[tauEst - 1];
    const s1 = cmnd[tauEst];
    const s2 = cmnd[tauEst + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom !== 0) betterTau = tauEst + (s2 - s0) / denom;
  }

  const freq = rate / betterTau;
  if (freq < minFreq || freq > maxFreq) return { freq: 0, clarity: 0, rms };
  return { freq, clarity: Math.max(0, Math.min(1, 1 - cmnd[tauEst])), rms };
}

/**
 * Accumulates arbitrary-sized PCM chunks into a fixed analysis window
 * (sliding with hop) so detection is independent of OS buffer sizes.
 */
export class AnalysisWindow {
  private buf: Float32Array;
  private filled = 0;
  private sinceLast = 0;

  constructor(
    private size: number,
    private hop: number,
  ) {
    this.buf = new Float32Array(size);
  }

  /** Pushes samples; returns a full window when a new hop is ready, else null. */
  push(samples: Float32Array): Float32Array | null {
    const n = samples.length;
    if (n >= this.size) {
      this.buf.set(samples.subarray(n - this.size));
      this.filled = this.size;
    } else {
      // shift left and append
      this.buf.copyWithin(0, n);
      this.buf.set(samples, this.size - n);
      this.filled = Math.min(this.size, this.filled + n);
    }
    this.sinceLast += n;
    if (this.filled < this.size || this.sinceLast < this.hop) return null;
    this.sinceLast = 0;
    return this.buf;
  }

  reset() {
    this.buf.fill(0);
    this.filled = 0;
    this.sinceLast = 0;
  }
}

/** Median smoothing of recent readings to reject octave jumps & glitches. */
export class PitchSmoother {
  private history: number[] = [];
  constructor(private length = 5) {}

  push(freq: number): number {
    if (freq <= 0) {
      this.history = [];
      return 0;
    }
    this.history.push(freq);
    if (this.history.length > this.length) this.history.shift();
    const sorted = [...this.history].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  }
}

/** Converts raw stream bytes into mono float samples. */
export function toMonoFloat(data: ArrayBuffer, channels: number, encoding: 'float32' | 'int16' = 'float32'): Float32Array {
  const src = encoding === 'int16' ? Float32Array.from(new Int16Array(data), (v) => v / 32768) : new Float32Array(data);
  if (channels <= 1) return src;
  const out = new Float32Array(Math.floor(src.length / channels));
  for (let i = 0; i < out.length; i++) {
    let s = 0;
    for (let c = 0; c < channels; c++) s += src[i * channels + c];
    out[i] = s / channels;
  }
  return out;
}
