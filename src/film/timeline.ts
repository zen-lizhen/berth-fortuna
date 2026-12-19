/**
 * Turns the script into frame timings for one cut. A spoken line lasts as long
 * as its recorded voice clip plus a breath; a line with no clip is timed from
 * its word count. Everything else is timed so it can be read.
 */
import { AS_SHORT, CUTS, SCENES } from './script';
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
  | { kind: 'doc'; id: string; variant: 'trades' | 'brief' | 'email'; heading: string; lines: string[] }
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

/**
 * How a beat plays in a cut: whether it plays at all, which cut's words it
 * uses (the demo cut can borrow the 1-minute cut's), and any new wording. A
 * reworded line has its own recording, under "<id>@<cut>".
 */
function wording(beat: Beat, cut: Cut): { from: Cut; text?: string; clipKey: string } | null {
  if (cut === 'full') return { from: 'full', clipKey: beat.id };
  let from: Cut = cut;
  let flag = cut === 'short' ? beat.short : beat.demo;
  if (flag === AS_SHORT) {
    from = 'short';
    flag = beat.short;
  }
  if (!flag) return null;
  return typeof flag === 'string' ? { from, text: flag, clipKey: `${beat.id}@${from}` } : { from, clipKey: beat.id };
}

const pick = <T>(items: T[], beat: { shortLines?: number[]; demoLines?: number[] }, from: Cut) => {
  const keep = from === 'short' ? beat.shortLines : from === 'demo' ? beat.demoLines : undefined;
  return keep ? keep.map((i) => items[i]) : items;
};

function play(beat: Beat, cut: Cut): PlayedBeat | null {
  const w = wording(beat, cut);
  if (!w) return null;
  const override = w.text;
  const clip = voiceClip(w.clipKey);
  switch (beat.kind) {
    case 'chat':
      return { kind: 'chat', id: beat.id, speaker: beat.speaker, text: override ?? beat.text, clip };
    case 'say':
      return { kind: 'say', id: beat.id, speaker: beat.speaker, text: override ?? beat.text, offscreen: !!beat.offscreen, clip };
    case 'note':
      return { kind: 'note', id: beat.id, text: override ?? beat.text };
    case 'log':
      return { kind: 'log', id: beat.id, lines: pick(beat.lines, beat, w.from) };
    case 'memory':
      return { kind: 'memory', id: beat.id, heading: beat.heading, lines: pick(beat.lines, beat, w.from) };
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
      const agent = beat.speaker === 'fortuna';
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
      // An email draft holds a little longer, for Maya to press Send.
      return 0.6 + beat.lines.length * 0.4 + (beat.variant === 'email' ? 4 : 3.6);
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
          const delay = beat.speaker === 'fortuna' ? AGENT_THINKING_FRAMES : 0;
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

export const TIMELINES = Object.fromEntries(CUTS.map((cut) => [cut, buildTimeline(cut)])) as Record<Cut, Timeline>;

/** When an email draft's Send button is pressed, in frames before the beat ends. */
export const SEND_PRESS_BEFORE_END = Math.round(2.2 * FPS);
