/** Sizes, places and colours shared by every scene. Units are composition pixels. */

export type Orientation = 'landscape' | 'portrait';
export type SkinId = 'phone' | 'laptop' | 'thread';
export const SKINS: SkinId[] = ['phone', 'laptop', 'thread'];

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FilmLayout {
  width: number;
  height: number;
  /** The illustrated room. */
  stage: Box;
  /** The part of the 1080×1080 room drawing the stage shows. */
  roomView: Box;
  device: Box;
  log: Box;
  /** Memory cards and documents slide up into this area. */
  overlay: Box;
  /** Exterior shots: the work log over the house. */
  exteriorLog: Box;
  /** The part of the 1920×1920 house drawing the frame shows. */
  houseView: Box;
  chatFont: number;
  logFont: number;
}

export const LAYOUTS: Record<Orientation, FilmLayout> = {
  landscape: {
    width: 1920,
    height: 1080,
    stage: { x: 0, y: 0, w: 720, h: 1080 },
    roomView: { x: 180, y: 0, w: 720, h: 1080 },
    device: { x: 764, y: 56, w: 600, h: 968 },
    log: { x: 1400, y: 56, w: 480, h: 968 },
    overlay: { x: 764, y: 520, w: 1116, h: 504 },
    exteriorLog: { x: 1010, y: 210, w: 840, h: 660 },
    houseView: { x: 0, y: 420, w: 1920, h: 1080 },
    chatFont: 27,
    logFont: 21,
  },
  portrait: {
    width: 1080,
    height: 1920,
    stage: { x: 0, y: 0, w: 1080, h: 700 },
    roomView: { x: 0, y: 190, w: 1080, h: 700 },
    device: { x: 40, y: 740, w: 1000, h: 760 },
    log: { x: 40, y: 1530, w: 1000, h: 350 },
    overlay: { x: 40, y: 1080, w: 1000, h: 720 },
    exteriorLog: { x: 60, y: 1300, w: 960, h: 570 },
    houseView: { x: 140, y: 0, w: 1080, h: 1920 },
    chatFont: 37,
    logFont: 29,
  },
};

export const C = {
  ink: '#0f172a',
  inkSoft: '#334155',
  quiet: '#64748b',
  line: '#e2e8f0',
  panel: '#eef1f4',
  white: '#ffffff',
  teal: '#0f766e',
  tealSoft: '#ccfbf1',
  indigo: '#4338ca',
  amber: '#b45309',
  amberSoft: '#fef3c7',
  green: '#15803d',
  logBg: '#0b1220',
  logText: '#e2e8f0',
  logQuiet: '#7c8aa0',
};

export const VERB_COLOURS: Record<string, string> = {
  start: '#94a3b8',
  read: '#7dd3fc',
  rule: '#c4b5fd',
  compute: '#fcd34d',
  check: '#5eead4',
  found: '#f9a8d4',
  draft: '#a5b4fc',
  revise: '#a5b4fc',
  write: '#cbd5e1',
  CONFLICT: '#fb923c',
};

export const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

/** 0→1 over `frames`, starting at `from`. */
export const ramp = (frame: number, from: number, frames: number) =>
  Math.min(1, Math.max(0, (frame - from) / frames));

/** Ease out cubic. */
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
