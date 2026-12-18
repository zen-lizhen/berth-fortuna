/**
 * Turns the script into frame timings for one cut. A spoken line lasts as long
 * as its recorded voice clip plus a breath; a line with no clip is timed from
 * its word count. Everything else is timed so it can be read.
 */
import { SCENES } from './script';
import type { Beat, Cut, LogLine, Scene, Shot, Speaker } from './script';
import { voiceClip, type PlayableClip } from './voices';

export const FPS = 30;
/** Pace for lines with no recording, spoken by the browser. */
const WORDS_PER_SECOND = 2.5;
const SHOT_LEAD_IN = 0.6;
/** Frames the assistant shows its typing dots before a reply appears and is spoken. */
export const AGENT_THINKING_FRAMES = 12;
/** Seconds of quiet after a line: a beat to take it in before the next one. */
const AFTER_AGENT = 1.0;
const AFTER_FAMILY = 0.7;

/** A beat as it plays in a given cut: words resolved, lines filtered. */
export type PlayedBeat =
  | { kind: 'chat'; id: string; speaker: Speaker; text: string; clip?: PlayableClip }
  | { kind: 'say'; id: string; speaker: 'maya' | 'devon'; text: string; offscreen: boolean; clip?: PlayableClip }
  | { kind: 'note'; id: string; text: string }
  | { kind: 'log'; id: string; lines: LogLine[] }
  | { kind: 'memory'; id: string; heading: string; lines: string[] }
  | { kind: 'doc'; id: string; variant: 'trades' | 'brief'; heading: string; lines: string[] }
  | { kind: 'card'; id: string; variant: 'disclaimer' | 'rules' | 'end'; seconds: number };

export interface TimedBeat {
  beat: PlayedBeat;
  /** Frames from the start of the shot. */
  start: number;
  dur: number;
}

export interface TimedShot {
  scene: Scene;
  shot: Shot;
  /** Frames from the start of the film. */
  start: number;
  dur: number;
  beats: TimedBeat[];
}

export interface VoicedLine {
  id: string;
  speaker: Speaker;
  text: string;
  /** Recorded voice; without one the browser speaks the line. */
  clip?: PlayableClip;
  /** Frames from the start of the film to the first spoken word. */
  start: number;
  /** Frames from the first spoken word to the end of the line's beat. */
  dur: number;
}

export interface Timeline {
  cut: Cut;
  shots: TimedShot[];
  total: number;
  voiced: VoicedLine[];
}

const words = (s: string) => s.trim().split(/\s+/).length;
const pick = <T>(items: T[], keep: number[] | undefined, cut: Cut) =>
  cut === 'short' && keep ? keep.map((i) => items[i]) : items;

function play(beat: Beat, cut: Cut): PlayedBeat | null {
  if (cut === 'short' && !beat.short) return null;
  const override = cut === 'short' && typeof beat.short === 'string' ? beat.short : undefined;
  const clip = voiceClip(beat.id, cut, override !== undefined);
  switch (beat.kind) {
    case 'chat':
      return { kind: 'chat', id: beat.id, speaker: beat.speaker, text: override ?? beat.text, clip };
    case 'say':
      return { kind: 'say', id: beat.id, speaker: beat.speaker, text: override ?? beat.text, offscreen: !!beat.offscreen, clip };
    case 'note':
      return { kind: 'note', id: beat.id, text: override ?? beat.text };
    case 'log':
      return { kind: 'log', id: beat.id, lines: pick(beat.lines, beat.shortLines, cut) };
    case 'memory':
      return { kind: 'memory', id: beat.id, heading: beat.heading, lines: pick(beat.lines, beat.shortLines, cut) };
    case 'doc':
      return { kind: 'doc', id: beat.id, variant: beat.variant, heading: beat.heading, lines: beat.lines };
    case 'card':
      return { kind: 'card', id: beat.id, variant: beat.variant, seconds: beat.seconds };
  }
}

/** Seconds a beat stays on screen. */
export function beatSeconds(beat: PlayedBeat, layout: Shot['layout']): number {
  switch (beat.kind) {
    case 'chat':
    case 'say': {
      const spoken = beat.clip ? beat.clip.seconds : words(beat.text) / WORDS_PER_SECOND;
      const agent = beat.speaker === 'groundwork';
      return Math.max(1.8, (agent ? AGENT_THINKING_FRAMES / FPS : 0) + spoken + (agent ? AFTER_AGENT : AFTER_FAMILY));
    }
    case 'note':
      return 3;
    case 'log': {
      const emphasis = beat.lines.filter((l) => l.emphasis).length;
      return 0.3 + beat.lines.length * LOG_LINE_SECONDS + emphasis * 1.5 + (layout === 'exterior' ? 1.6 : 1);
    }
    case 'memory':
      return 0.6 + beat.lines.length * (MEMORY_LINE_FRAMES / FPS) + 3.2;
    case 'doc':
      return 0.6 + beat.lines.length * 0.4 + 3.6;
    case 'card':
      return beat.seconds;
  }
}

/** Seconds between work-log lines appearing. */
export const LOG_LINE_SECONDS = 0.5;
/** Frames between memory-card lines being written. */
export const MEMORY_LINE_FRAMES = 20;

export function buildTimeline(cut: Cut): Timeline {
  const shots: TimedShot[] = [];
  const voiced: VoicedLine[] = [];
  let at = 0;

  for (const scene of SCENES) {
    for (const shot of scene.shots) {
      const played = shot.beats.map((b) => play(b, cut)).filter((b): b is PlayedBeat => b !== null);
      if (played.length === 0) continue;
      const lead = shot.layout === 'card' ? 0 : Math.round(SHOT_LEAD_IN * FPS);
      let t = lead;
      const beats: TimedBeat[] = played.map((beat) => {
        const dur = Math.round(beatSeconds(beat, shot.layout) * FPS);
        const timed = { beat, start: t, dur };
        if (beat.kind === 'chat' || beat.kind === 'say') {
          const delay = beat.speaker === 'groundwork' ? AGENT_THINKING_FRAMES : 0;
          voiced.push({ id: beat.id, speaker: beat.speaker, text: beat.text, clip: beat.clip, start: at + t + delay, dur: dur - delay });
        }
        t += dur;
        return timed;
      });
      shots.push({ scene, shot, start: at, dur: t, beats });
      at += t;
    }
  }

  return { cut, shots, total: at, voiced };
}

export const TIMELINES: Record<Cut, Timeline> = {
  short: buildTimeline('short'),
  full: buildTimeline('full'),
};
