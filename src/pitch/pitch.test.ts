import { describe, expect, it } from 'vitest';
import scenesSource from './Scenes.tsx?raw';
import { ARCH_SIZE } from './Architecture';
import {
  DEMO_END,
  DEMO_SECONDS,
  DEMO_SHOWN,
  DEMO_START,
  PITCH_LIMIT,
  PITCH_SECONDS,
  SECTIONS,
  SPEED,
  TIMED,
  cue,
  pitchTime,
  sectionEnd,
  sectionStart,
} from './narration';
import { RECORDING, clipSegments, clipTime } from './recording';
import { CAPTION, FACE, VIDEO } from './kit';
import { TIMELINES, FPS } from '../film/timeline';

/** The demo has no voice for its first 14 seconds (measured from its audio). */
const DEMO_QUIET_OPENING = 14;

describe('pitch video timing', () => {
  it('fits the 6-minute limit, demo included', () => {
    expect(PITCH_SECONDS).toBeLessThanOrEqual(360);
    expect(PITCH_SECONDS).toBeGreaterThan(PITCH_LIMIT - 0.1);
    expect(DEMO_SECONDS).toBe(TIMELINES.demo.total / FPS);
  });

  it('plays the recording at most a little faster than recorded', () => {
    expect(SPEED).toBeGreaterThanOrEqual(1);
    expect(SPEED).toBeLessThan(1.07);
  });

  it('says "Meet Fortuna" while the demo opens, before the demo has any voice', () => {
    expect(cue('m1')).toBeGreaterThan(DEMO_START);
    const meet = RECORDING.meet;
    expect(pitchTime('meet', meet.speechEnd) - DEMO_START).toBeLessThan(DEMO_QUIET_OPENING);
  });

  it('shows the demo up to its end card, then the market section', () => {
    expect(DEMO_END - DEMO_START).toBeCloseTo(DEMO_SHOWN, 9);
    expect(DEMO_SHOWN).toBeLessThanOrEqual(DEMO_SECONDS);
    expect(sectionStart('market')).toBe(DEMO_END);
    expect(cue('c1')).toBeGreaterThanOrEqual(DEMO_END);
    expect(sectionEnd('team')).toBeCloseTo(PITCH_SECONDS, 5);
  });

  it('cuts only pauses, never inside a sentence a word is being said in', () => {
    for (const [id, clip] of Object.entries(RECORDING)) {
      const starts = Object.values(clip.starts);
      for (const [from, to] of clip.cuts) {
        expect(to - from, id).toBeGreaterThan(0);
        expect(to - from, id).toBeLessThan(1);
        for (const s of starts) expect(s < from - 0.15 || s > to + 0.15, `${id} ${from}`).toBe(true);
      }
      expect(clip.in).toBeLessThan(Math.min(...starts));
      expect(clip.out).toBeGreaterThan(clip.speechEnd);
    }
  });

  it('has a recorded start for every sentence, and keeps them in order inside their scenes', () => {
    const ids = new Set<string>();
    let last = -1;
    for (const s of TIMED) {
      expect(ids.has(s.id)).toBe(false);
      ids.add(s.id);
      expect(s.start).toBeGreaterThan(last);
      last = s.start;
      expect(s.end).toBeGreaterThan(s.start);
      if (s.section !== 'meet') {
        expect(s.start).toBeGreaterThanOrEqual(sectionStart(s.section) - 1e-9);
        expect(s.end).toBeLessThanOrEqual(sectionEnd(s.section) + 1e-9);
      }
    }
    expect(ids.size).toBe(SECTIONS.reduce((a, s) => a + s.sentences.length, 0));
  });

  it('maps the recording to the pitch past each cut', () => {
    const clip = RECORDING.architecture;
    const [from, to] = clip.cuts[0];
    expect(clipTime(clip, to)).toBeCloseTo(from - clip.in, 9);
    expect(clipTime(clip, (from + to) / 2)).toBeCloseTo(from - clip.in, 9);
    expect(clipSegments(clip)).toHaveLength(clip.cuts.length + 1);
  });

  it('times scenes only to sentences that exist', () => {
    const ids = new Set(TIMED.map((s) => s.id));
    const used = [...scenesSource.matchAll(/(?:cue|within|until)\('([a-z0-9]+)'/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(30);
    for (const id of used) expect(ids.has(id), id).toBe(true);
  });

  it("says the figures the deck and film use", () => {
    const text = TIMED.map((s) => s.text).join(' ');
    for (const phrase of ['three thousand dollars of employer match', 'twelve-hundred-dollar childcare credit', 'eight hundred dollars', '11.3 percent', 'ten million households', 'twelve-billion-dollar', 'twelve thousand five hundred households', 'fifteen million dollars', 'It never moves money.']) {
      expect(text).toContain(phrase);
    }
  });
});

describe('pitch video layout', () => {
  it('keeps the camera corner inside the frame and clear of the captions', () => {
    expect(FACE.x + FACE.w).toBeLessThanOrEqual(VIDEO.width - 40);
    expect(FACE.y + FACE.h).toBeLessThanOrEqual(VIDEO.height - 40);
    expect(CAPTION.x + CAPTION.maxWidth).toBeLessThan(FACE.x);
  });

  it('fits the architecture diagram in the deck slide', () => {
    expect(ARCH_SIZE.w).toBe(2560 - 2 * 120);
  });
});
