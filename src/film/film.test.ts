import { describe, expect, it } from 'vitest';
import { F } from './figures';
import { CUTS, SCENES } from './script';
import { FPS, TIMELINES } from './timeline';

describe('film figures match the script doc', () => {
  it('401(k)', () => {
    expect(F.matchLeftBehind).toBe('$3,550');
    expect(F.costPerPaycheckAt6).toBe('$98');
    expect(F.costPerPaycheckAt10).toBe('$254');
    expect([F.cashMonthsBase, F.cashMonthsAt6, F.cashMonthsAt10]).toEqual(['6.0', '5.8', '5.4']);
    expect([F.matchPerPaycheckBefore, F.matchPerPaycheckAfter]).toEqual(['$191.15', '$327.69']);
  });

  it('dependent care and safe harbor', () => {
    expect([F.dcfsaOldLimit, F.dcfsaLimit, F.credit2026]).toEqual(['$5,000', '$7,500', '$1,200']);
    expect([F.fsaIncomeTax, F.fsaPayrollTax, F.fsaTotal, F.fsaGainOverCredit]).toEqual(['$2,102', '$566', '$2,668', '$1,468']);
    expect([F.safeHarborRequired, F.withholdingProjected, F.withholdingGap]).toEqual(['$59,400', '$56,160', '$3,240']);
  });

  it('harvest and concentration', () => {
    expect([F.tlhLoss, F.tlhBenefit2026, F.tlhCarryforward]).toEqual(['$4,847', '$852', '$1,847']);
    expect([F.nvdaNow, F.nvdaPhase1, F.nvdaPhase2, F.aaplPhase1]).toEqual(['11.3%', '9.5%', '5.0%', '7.6%']);
    expect([F.techDropAfterPhase1, F.techDropAfterPhase2, F.techDropDifference]).toEqual(['−$48,300', '−$40,300', '$8,000']);
    expect([F.phase2Tax, F.phase2TaxRounded, F.riseToRevisit]).toEqual(['$4,628', '$4,600', '30%']);
  });
});

/** File names in public/voices/, found without loading them. */
const VOICE_FILES = Object.keys(import.meta.glob('../../public/voices/*.m4a')).map((path) => path.split('/').pop());

describe('film timeline', () => {
  it('the full film runs five to eight minutes; the short cut a minute or so; the demo cut about two', () => {
    const full = TIMELINES.full.total / FPS;
    const short = TIMELINES.short.total / FPS;
    const demo = TIMELINES.demo.total / FPS;
    expect(full).toBeGreaterThan(5 * 60);
    expect(full).toBeLessThan(8 * 60);
    expect(short).toBeGreaterThan(55);
    expect(short).toBeLessThan(100);
    expect(demo).toBeGreaterThan(105);
    expect(demo).toBeLessThanOrEqual(120);
  });

  it('has a recorded voice for every spoken line, and its file', () => {
    for (const timeline of CUTS.map((cut) => TIMELINES[cut])) {
      for (const line of timeline.voiced) {
        expect(line.clip, line.id).toBeDefined();
        expect(VOICE_FILES, line.clip!.file).toContain(line.clip!.file);
      }
    }
  });

  it('gives every recorded line at least as long as its clip', () => {
    for (const timeline of CUTS.map((cut) => TIMELINES[cut])) {
      for (const line of timeline.voiced) {
        if (line.clip) expect(line.dur / FPS).toBeGreaterThanOrEqual(line.clip.seconds);
      }
    }
  });

  it('never plays the full wording over a reworded line', () => {
    const fullText = new Map(TIMELINES.full.voiced.map((l) => [l.id, l.text]));
    const shortText = new Map(TIMELINES.short.voiced.map((l) => [l.id, l.text]));
    for (const line of TIMELINES.short.voiced) {
      if (line.clip && line.text !== fullText.get(line.id)) expect(line.clip.file).toContain('.short.');
    }
    // A demo line reworded for the demo has its own .demo. clip; one borrowed from the short cut, the short cut's.
    for (const line of TIMELINES.demo.voiced) {
      if (!line.clip || line.text === fullText.get(line.id)) continue;
      expect(line.clip.file).toContain(line.text === shortText.get(line.id) ? '.short.' : '.demo.');
    }
  });

  it('the full film keeps every scene in order', () => {
    const numbers = [...new Set(TIMELINES.full.shots.map((s) => s.scene.number))];
    expect(numbers).toEqual(SCENES.map((s) => s.number));
  });

  it('the short cut keeps the overnight run, the self-catch, the decision and January', () => {
    const ids = TIMELINES.short.shots.flatMap((s) => s.beats.map((b) => b.beat.id));
    expect(ids).toEqual(expect.arrayContaining(['s1-log', 's4-log', 's5-memory', 's7-log', 'end']));
    const conflict = TIMELINES.short.shots
      .flatMap((s) => s.beats)
      .find((b) => b.beat.id === 's4-log');
    expect(conflict?.beat.kind === 'log' && conflict.beat.lines.some((l) => l.tone === 'conflict')).toBe(true);
  });

  it('the demo cut keeps the night shift, the new rule, the self-catch, the decision and the handoff', () => {
    const ids = TIMELINES.demo.shots.flatMap((s) => s.beats.map((b) => b.beat.id));
    expect(ids).toEqual(expect.arrayContaining(['disclaimer', 's1-log', 's3-log2', 's3-a4', 's4-log', 's5-memory', 's6-email', 'end']));
  });

  it('leaves sending to Maya: the email draft is hers to send, and Fortuna says so', () => {
    const beats = SCENES.flatMap((s) => s.shots.flatMap((shot) => shot.beats));
    const email = beats.find((b) => b.id === 's6-email');
    expect(email?.kind === 'doc' && email.variant === 'email' && email.heading).toContain('for Maya to review and send');
    const handoff = beats.find((b) => b.id === 's6-a1');
    expect(handoff?.kind === 'chat' && handoff.text).toContain("I don't send anything myself");
  });

  it('never overclaims or names a real assistant product', () => {
    const text = JSON.stringify(SCENES);
    for (const banned of ['zero risk', 'guaranteed', 'immutable', 'verified', 'ChatGPT', 'Gemini', 'Copilot', 'Siri', 'Alexa']) {
      expect(text).not.toContain(banned);
    }
  });
});
