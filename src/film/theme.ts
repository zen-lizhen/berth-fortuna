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

/** Berth's palette: cream and sand, forest green, a gold accent. */
export const C = {
  ink: '#1c2b22',
  inkSoft: '#3f4a42',
  quiet: '#6f7468',
  line: '#e4ddcf',
  panel: '#ece6da',
  white: '#ffffff',
  forest: '#1f3b2d',
  forestSoft: '#e1eae2',
  gold: '#c39a55',
  goldDeep: '#8f6d33',
  /** The family's own assistant, which is not Berth's: its accent stays its own. */
  assistant: '#4f46e5',
  amber: '#b45309',
  amberSoft: '#fef3c7',
  green: '#2f6b45',
  logBg: '#16291f',
  logText: '#ece6d8',
  logQuiet: '#93a092',
};

export const VERB_COLOURS: Record<string, string> = {
  start: '#a3ad9f',
  read: '#a9cbdc',
  rule: '#cbb9e3',
  compute: '#e0bd74',
  check: '#9fd3ae',
  found: '#eaa99b',
  draft: '#bfc6ec',
  revise: '#bfc6ec',
  write: '#ddd6c4',
  CONFLICT: '#f2a65e',
};

export const FONT = "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

/** 0→1 over `frames`, starting at `from`. */
export const ramp = (frame: number, from: number, frames: number) =>
  Math.min(1, Math.max(0, (frame - from) / frames));

/** Ease out cubic. */
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
