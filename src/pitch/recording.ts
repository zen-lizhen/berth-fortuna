/**
 * The presenter's recording for the pitch video: one clip per section, and
 * where in each clip every sentence starts (seconds into the clip), measured
 * from the audio by aligning the script to its pauses (the aligner in
 * scripts/split-voices.py).
 *
 * The clips themselves are never in this repository or in a deploy: the render
 * copies them in from a private folder (`--face-dir`). This file holds only the
 * edit: where each clip is trimmed and which long pauses are shortened.
 */
import type { SectionId } from './narration';

export interface Clip {
  file: string;
  /** Seconds into the clip where it starts and ends in the pitch. */
  in: number;
  out: number;
  /** Where the last word ends. */
  speechEnd: number;
  /** Long pauses shortened: [from, to] seconds into the clip are left out. */
  cuts: [number, number][];
  /** Seconds into the clip each sentence starts. */
  starts: Record<string, number>;
}

/** The recording's pieces, recorded 2026-12-18. Pauses longer than 0.6 s keep 0.4 s. */
export const RECORDING: Record<SectionId, Clip> = {
  problem: {
    file: '01-problem-patels.mp4',
    in: 0.4,
    out: 40.5,
    speechEnd: 40.34,
    cuts: [[32.17, 32.8]],
    starts: { a1: 0.9, a2: 4.98, a3: 11.9, a4: 13.94, a5: 33.0, a6: 36.96 },
  },
  tools: {
    file: '02-why-existing-fail.mp4',
    in: 0.0,
    out: 39.9,
    speechEnd: 39.84,
    cuts: [[19.04, 19.35], [32.34, 32.65]],
    starts: { b1: 0.29, b2: 3.48, b3: 19.55, b4: 32.85 },
  },
  meet: {
    file: '03-demo-intro.mp4',
    in: 0.0,
    out: 7.9,
    speechEnd: 7.68,
    cuts: [],
    starts: { m1: 0.05 },
  },
  market: {
    file: '04-market-personas.mp4',
    in: 0.0,
    out: 64.05,
    speechEnd: 63.84,
    cuts: [[16.13, 16.35], [55.27, 55.5]],
    starts: { c1: 0.03, c2: 10.47, c3: 16.55, c4: 30.74, c5: 35.09, c6: 43.11, c7: 47.98, c8: 55.7 },
  },
  architecture: {
    file: '05-architecture-trust.mp4',
    in: 0.0,
    out: 51.1,
    speechEnd: 50.97,
    cuts: [[4.45, 4.69], [9.92, 10.14], [28.04, 28.26], [39.68, 40.42]],
    starts: { d1: 0.02, d2: 4.89, d3: 10.34, d4: 17.48, d5: 28.46, d6: 40.62, d7: 44.11, d8: 49.45 },
  },
  gtm: {
    file: '06-gtm-roadmap.mp4',
    in: 0.5,
    out: 42.54,
    speechEnd: 42.46,
    cuts: [[20.54, 20.77], [31.0, 31.44]],
    starts: { e1: 0.79, e2: 12.72, e3: 16.99, e4: 31.64 },
  },
  team: {
    file: '07-team-close.mp4',
    in: 0.1,
    out: 21.06,
    speechEnd: 20.75,
    cuts: [],
    starts: { f1: 0.35, f2: 11.2, f3: 13.12 },
  },
};

/** Seconds of the clip that play, before any change of speed. */
export const clipSeconds = (c: Clip) => c.out - c.in - c.cuts.reduce((a, [from, to]) => a + (to - from), 0);

/** Seconds into the played clip (before any change of speed) for a moment in the recording. */
export function clipTime(c: Clip, at: number): number {
  let t = at - c.in;
  for (const [from, to] of c.cuts) {
    if (at >= to) t -= to - from;
    else if (at > from) t -= at - from;
  }
  return t;
}

/** The pieces of the clip that play, in order: [from, to] seconds into the recording. */
export function clipSegments(c: Clip): [number, number][] {
  const out: [number, number][] = [];
  let from = c.in;
  for (const [a, b] of c.cuts) {
    out.push([from, a]);
    from = b;
  }
  out.push([from, c.out]);
  return out;
}
