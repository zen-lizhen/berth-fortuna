/**
 * Voices.
 *
 * Lines are recorded voices (Gemini text-to-speech via Cadence), listed in
 * voiceClips.ts by script line id; the timeline gives each line as long as its
 * clip runs. scripts/split-voices.py makes the clips from the takes in
 * scripts/voices/takes.json. A line with no clip falls back to the viewer's
 * own browser voice (Web Speech API), timed from its word count.
 */
import { staticFile } from 'remotion';
import type { Speaker } from './script';
import { VOICE_CLIPS, type VoiceClip } from './voiceClips';

export interface PlayableClip extends VoiceClip {
  src: string;
}

/**
 * The recorded clip under a key: a line's id, or "<id>@<cut>" for a cut's
 * reworded line, so a reworded line never plays the full film's wording.
 * staticFile() resolves the public folder both in the web player and when the
 * film is rendered to video.
 */
export function voiceClip(key: string): PlayableClip | undefined {
  const clip = VOICE_CLIPS[key];
  return clip && { ...clip, src: staticFile(`voices/${clip.file}`) };
}

/** Preferred browser voices per speaker, best first. The first one installed wins. */
export const VOICE_PREFERENCES: Record<Speaker, { names: string[]; pitch: number; rate: number }> = {
  fortuna: {
    names: ['Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Karen', 'Moira'],
    pitch: 1,
    rate: 1.08,
  },
  maya: {
    names: ['Ava', 'Allison', 'Victoria', 'Susan', 'Microsoft Zira', 'Google UK English Female', 'Tessa', 'Fiona'],
    pitch: 1.08,
    rate: 1.08,
  },
  devon: {
    names: ['Daniel', 'Alex', 'Tom', 'Aaron', 'Microsoft Guy', 'Microsoft David', 'Google UK English Male', 'Fred'],
    pitch: 0.92,
    rate: 1.08,
  },
};

/** Words a speech engine tends to misread, rewritten for the ear only. */
const SAY_AS: [RegExp, string][] = [
  [/401\(k\)/g, '401 k'],
  [/\bVXUS\b/g, 'V X U S'],
  [/\bIXUS\b/g, 'I X U S'],
  [/\bVGT\b/g, 'V G T'],
  [/\bVTI\b/g, 'V T I'],
  [/\bIRA\b/g, 'I R A'],
  [/\bFSA\b/g, 'F S A'],
  [/\bCPA\b/g, 'C P A'],
  [/\bDec (\d)/g, 'December $1'],
  [/\bJan (\d)/g, 'January $1'],
];

export const forTheEar = (text: string) => SAY_AS.reduce((t, [re, to]) => t.replace(re, to), text);
