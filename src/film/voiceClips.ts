/**
 * Recorded voice clips, one per script line, written by scripts/split-voices.py
 * from the takes in scripts/voices/takes.json. Do not edit by hand.
 * A key ending in @short or @demo is that cut's own wording of the line.
 */
export interface VoiceClip {
  /** File in public/voices/. */
  file: string;
  seconds: number;
}

export const VOICE_CLIPS: Record<string, VoiceClip> = {
  's1-brief': { file: 's1-brief.m4a', seconds: 29.01 },
  's1-devon': { file: 's1-devon.m4a', seconds: 0.7 },
  's1-maya': { file: 's1-maya.m4a', seconds: 3.15 },
  's2-a1': { file: 's2-a1.m4a', seconds: 16.83 },
  's2-a2': { file: 's2-a2.m4a', seconds: 15.87 },
  's2-a3': { file: 's2-a3.m4a', seconds: 8.83 },
  's2-q1': { file: 's2-q1.m4a', seconds: 1.43 },
  's2-q2': { file: 's2-q2.m4a', seconds: 1.41 },
  's2-q3': { file: 's2-q3.m4a', seconds: 1.41 },
  's3-a1': { file: 's3-a1.m4a', seconds: 24.86 },
  's3-a2': { file: 's3-a2.m4a', seconds: 8.13 },
  's3-a3': { file: 's3-a3.m4a', seconds: 14.12 },
  's3-a4': { file: 's3-a4.m4a', seconds: 30.96 },
  's3-a4@demo': { file: 's3-a4.demo.m4a', seconds: 22.41 },
  's3-a5': { file: 's3-a5.m4a', seconds: 2.07 },
  's3-devon': { file: 's3-devon.m4a', seconds: 0.33 },
  's3-maya': { file: 's3-maya.m4a', seconds: 2.5 },
  's3-q1': { file: 's3-q1.m4a', seconds: 2.0 },
  's3-q2': { file: 's3-q2.m4a', seconds: 1.42 },
  's3-q3': { file: 's3-q3.m4a', seconds: 1.02 },
  's3-q4': { file: 's3-q4.m4a', seconds: 3.27 },
  's4-a1': { file: 's4-a1.m4a', seconds: 24.08 },
  's4-a1@short': { file: 's4-a1.short.m4a', seconds: 10.84 },
  's4-a2': { file: 's4-a2.m4a', seconds: 12.98 },
  's4-a3': { file: 's4-a3.m4a', seconds: 11.86 },
  's4-maya': { file: 's4-maya.m4a', seconds: 1.32 },
  's4-q1': { file: 's4-q1.m4a', seconds: 7.21 },
  's4-q1@short': { file: 's4-q1.short.m4a', seconds: 2.47 },
  's5-a1': { file: 's5-a1.m4a', seconds: 3.78 },
  's5-a1@short': { file: 's5-a1.short.m4a', seconds: 1.65 },
  's5-a2': { file: 's5-a2.m4a', seconds: 20.63 },
  's5-a2@short': { file: 's5-a2.short.m4a', seconds: 11.51 },
  's5-a3': { file: 's5-a3.m4a', seconds: 9.38 },
  's5-devon': { file: 's5-devon.m4a', seconds: 0.49 },
  's5-q1': { file: 's5-q1.m4a', seconds: 3.07 },
  's5-q1@short': { file: 's5-q1.short.m4a', seconds: 1.86 },
  's5-q2': { file: 's5-q2.m4a', seconds: 2.24 },
  's5-q3': { file: 's5-q3.m4a', seconds: 2.89 },
  's5-q4': { file: 's5-q4.m4a', seconds: 1.69 },
  's6-a1': { file: 's6-a1.m4a', seconds: 6.79 },
  's6-q1': { file: 's6-q1.m4a', seconds: 1.83 },
  's7-a1': { file: 's7-a1.m4a', seconds: 15.19 },
};
