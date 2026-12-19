/**
 * The pitch video's narration (Dubai pitch video script v2), one entry per
 * sentence, and when each is said. The 2-minute demo sits between the first
 * two sections and the last four.
 *
 * Timing comes from the presenter's recording (recording.ts): each section
 * plays its clip, played a little faster where needed so the whole video,
 * demo included, fits the 6-minute limit. Every scene and caption follows
 * the sentence starts measured there.
 */
import { TIMELINES, FPS } from '../film/timeline';
import { RECORDING, clipSeconds, clipTime } from './recording';

export type SectionId = 'problem' | 'tools' | 'meet' | 'market' | 'architecture' | 'gtm' | 'team';

export interface Sentence {
  id: string;
  text: string;
}

export interface Section {
  id: SectionId;
  /** Seconds the script gives the section. */
  seconds: number;
  sentences: Sentence[];
}

export const SECTIONS: Section[] = [
  {
    id: 'problem',
    seconds: 30,
    sentences: [
      { id: 'a1', text: 'Meet the Patels, a fictional family, but a familiar one.' },
      { id: 'a2', text: 'Two incomes, equity, childcare, a mortgage, investments in several places.' },
      { id: 'a3', text: 'Nothing is broken.' },
      {
        id: 'a4',
        text: 'Yet last year they left more than three thousand dollars of employer match behind, missed a twelve-hundred-dollar childcare credit, paid eight hundred dollars in avoidable tax, and carried 11.3 percent concentration in one stock without seeing it.',
      },
      { id: 'a5', text: 'Affluent families do not lose money in one big mistake.' },
      { id: 'a6', text: 'They lose it quietly, in gaps between systems.' },
    ],
  },
  {
    id: 'tools',
    seconds: 30,
    sentences: [
      { id: 'b1', text: 'Budget apps look backward.' },
      {
        id: 'b2',
        text: "AUM wealth managers have two drawbacks: they are expensive, and the fee eats into family wealth year after year; and they manage one slice of assets, not always personalised to the family's whole situation.",
      },
      {
        id: 'b3',
        text: 'General-purpose personal agents do not proactively track family-specific finance, tax rule changes, or wash-sale clearances, and they need heavy setup to remember your life.',
      },
      { id: 'b4', text: 'Privacy is the dilemma: without connecting the bank they are useless; connecting it, they are dangerous.' },
    ],
  },
  {
    id: 'meet',
    seconds: 6,
    sentences: [{ id: 'm1', text: 'Meet Fortuna by Berth, your household finance specialist, inside the assistant you already use.' }],
  },
  {
    id: 'market',
    seconds: 60,
    sentences: [
      { id: 'c1', text: 'In the US, about ten million households have over one million dollars in investable assets or over four hundred thousand dollars in income.' },
      { id: 'c2', text: 'At one hundred dollars a month, that is a twelve-billion-dollar annual market.' },
      {
        id: 'c3',
        text: 'Our beachhead is twelve thousand five hundred households: dual-income equity couples, owners and partners with income from multiple states, and households in transition near retirement.',
      },
      { id: 'c4', text: 'That is fifteen million dollars in annual recurring revenue.' },
      { id: 'c5', text: 'These families are complex enough to lose money quietly, and not rich enough for a full family office.' },
      { id: 'c6', text: 'They already pay for advice, software, and tax preparation.' },
      { id: 'c7', text: 'What they do not have is one specialist watching the whole picture, all year, between appointments.' },
      { id: 'c8', text: 'That gap is where Fortuna sits, and it is why a flat monthly fee, not a percentage of assets, fits them.' },
    ],
  },
  {
    id: 'architecture',
    seconds: 60,
    sentences: [
      { id: 'd1', text: 'Fortuna is built on three open layers you can inspect.' },
      { id: 'd2', text: "First, an open-source ledger that keeps the family's records straight." },
      { id: 'd3', text: 'Second, an open knowledge repository, so every tax or benefits claim cites its rule.' },
      { id: 'd4', text: 'Third, an open context layer that installs as skills in the assistant you already use, so Fortuna remembers what you decided and why.' },
      { id: 'd5', text: 'You choose how it runs: private deployment if privacy comes first, hosted if ease comes first, and any model you trust underneath.' },
      { id: 'd6', text: 'No bank credentials are needed for the first check.' },
      { id: 'd7', text: 'Fortuna proposes, you approve, and every decision is journaled.' },
      { id: 'd8', text: 'It never moves money.' },
    ],
  },
  {
    id: 'gtm',
    seconds: 40,
    sentences: [
      {
        id: 'e1',
        text: 'We start with a free minimal skill: install it in your current personal agent and run a prior-year and benefits check yourself with redacted forms, no bank connection.',
      },
      { id: 'e2', text: 'That first check shows the quiet losses in your own numbers.' },
      {
        id: 'e3',
        text: 'Then families who want Fortuna watching all year move to the hosted service for continuous tracking of their financial health, or deploy the open-source version privately if privacy is paramount.',
      },
      { id: 'e4', text: 'Prototype live now, private beta across the three personas next, hosted Fortuna after that, then US families in the UAE and beyond.' },
    ],
  },
  {
    id: 'team',
    seconds: 20,
    sentences: [
      { id: 'f1', text: 'I am Zhen Li, PhD in computer science, and formerly Microsoft Azure, Amazon, and AWS engineer and product manager, MBA from UW Foster.' },
      { id: 'f2', text: 'I live with Fortuna every day.' },
      { id: 'f3', text: 'Fortuna by Berth: the specialist your family office would hire, inside the assistant you already trust. Thank you.' },
    ],
  },
];

/** The longest the pitch may run, demo included: the limit is 6:00. */
export const PITCH_LIMIT = 359.5;
/** Quiet between two sections' clips, and before the demo. */
const SECTION_GAP = 0.25;
const DEMO_GAP = 0.3;
/** "Meet Fortuna" is said over the demo's opening, which is silent for its first 14 seconds. */
const MEET_INTO_DEMO = 0.4;
/** The demo plays up to its end card, then the market section fades in; its clip starts once the scene is up. */
export const DEMO_SHOWN = 115.4;
const MARKET_LEAD = 0.3;
/** The close holds after the last word. */
const END_HOLD = 1.2;

export const DEMO_SECONDS = TIMELINES.demo.total / FPS;

const NARRATED: SectionId[] = ['problem', 'tools', 'market', 'architecture', 'gtm', 'team'];
const FIXED = 4 * SECTION_GAP + DEMO_GAP + DEMO_SHOWN + MARKET_LEAD + END_HOLD;

/**
 * How much faster than recorded the clips play: just enough to fit the limit,
 * never slower than recorded. The pitch of the voice is kept.
 */
export const SPEED = Math.max(1, NARRATED.reduce((a, id) => a + clipSeconds(RECORDING[id]), 0) / (PITCH_LIMIT - FIXED));

/** Seconds a section's clip plays in the pitch. */
export const clipLength = (id: SectionId) => clipSeconds(RECORDING[id]) / SPEED;

/** When each section's clip starts in the pitch. */
export const CLIP_START: Record<SectionId, number> = (() => {
  const tools = clipLength('problem') + SECTION_GAP;
  const demo = tools + clipLength('tools') + DEMO_GAP;
  const market = demo + DEMO_SHOWN + MARKET_LEAD;
  const architecture = market + clipLength('market') + SECTION_GAP;
  const gtm = architecture + clipLength('architecture') + SECTION_GAP;
  const team = gtm + clipLength('gtm') + SECTION_GAP;
  return { problem: 0, tools, meet: demo + MEET_INTO_DEMO, market, architecture, gtm, team };
})();

/** The demo starts after the first two sections, and is shown up to its end card. */
export const DEMO_START = CLIP_START.meet - MEET_INTO_DEMO;
export const DEMO_END = DEMO_START + DEMO_SHOWN;

export const PITCH_SECONDS = CLIP_START.team + clipLength('team') + END_HOLD;

/** Pitch seconds for a moment in a section's recording. */
export const pitchTime = (id: SectionId, at: number) => CLIP_START[id] + clipTime(RECORDING[id], at) / SPEED;

/** When each section's scene is on screen: from its clip's start to the next scene. "meet" is the demo. */
const WINDOW: Record<SectionId, [number, number]> = {
  problem: [0, CLIP_START.tools],
  tools: [CLIP_START.tools, DEMO_START],
  meet: [DEMO_START, DEMO_END],
  market: [DEMO_END, CLIP_START.architecture],
  architecture: [CLIP_START.architecture, CLIP_START.gtm],
  gtm: [CLIP_START.gtm, CLIP_START.team],
  team: [CLIP_START.team, PITCH_SECONDS],
};

export interface TimedSentence extends Sentence {
  section: SectionId;
  start: number;
  end: number;
}

/** Every sentence with its start and end, in pitch seconds. A sentence lasts until the next one starts. */
export const TIMED: TimedSentence[] = SECTIONS.flatMap((section) => {
  const clip = RECORDING[section.id];
  const starts = section.sentences.map((s) => {
    const at = clip.starts[s.id];
    if (at === undefined) throw new Error(`No recorded start for ${s.id}`);
    return pitchTime(section.id, at);
  });
  const last = pitchTime(section.id, clip.speechEnd) + 0.3;
  return section.sentences.map((s, i) => ({ ...s, section: section.id, start: starts[i], end: i + 1 < starts.length ? starts[i + 1] : last }));
});

const BY_ID = Object.fromEntries(TIMED.map((s) => [s.id, s]));

/** When a sentence starts, in pitch seconds. */
export const cue = (id: string): number => {
  const s = BY_ID[id];
  if (!s) throw new Error(`No sentence ${id}`);
  return s.start;
};

export const sectionStart = (id: SectionId) => WINDOW[id][0];
export const sectionEnd = (id: SectionId) => WINDOW[id][1];

/** The sentence being said at a moment, for captions. */
export const sentenceAt = (seconds: number): TimedSentence | undefined =>
  TIMED.find((s) => seconds >= s.start && seconds < s.end - 0.15);
