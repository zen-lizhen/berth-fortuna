/**
 * The film script as data: the one place every line, work-log step and memory
 * card lives. Scenes read this file; figures come from figures.ts.
 *
 * Each beat plays in the full film. A beat with `short` also plays in the
 * 1-minute cut, and one with `demo` in the 2-minute demo cut: `true` keeps the
 * same words, a string replaces them, and `demo: AS_SHORT` borrows the 1-minute
 * cut's words (and recording). Log and card beats with `shortLines` or
 * `demoLines` keep only those lines in that cut.
 */
import { F } from './figures';

/** full: the whole film. short: the 1-minute cut. demo: the 2-minute cut for the submission video. */
export type Cut = 'short' | 'full' | 'demo';
export const CUTS: Cut[] = ['full', 'short', 'demo'];

/** `demo: AS_SHORT` plays a beat in the demo cut exactly as in the 1-minute cut. */
export const AS_SHORT = 'as-short' as const;
export type Speaker = 'maya' | 'devon' | 'fortuna';
export type Person = 'maya' | 'devon' | 'anika' | 'rohan';
export type Backdrop = 'house-dawn' | 'house-snow' | 'kitchen' | 'living' | 'dining';
export type Layout = 'exterior' | 'split' | 'card';
export type LogTone = 'normal' | 'conflict' | 'ok' | 'quiet';

export interface LogLine {
  t: string;
  verb: string;
  text: string;
  tone?: LogTone;
  /** Hold and zoom on this line. */
  emphasis?: boolean;
}

interface BeatBase {
  id: string;
  short?: true | string;
  demo?: true | string | typeof AS_SHORT;
}

export type Beat =
  | (BeatBase & { kind: 'chat'; speaker: Speaker; text: string })
  | (BeatBase & { kind: 'say'; speaker: 'maya' | 'devon'; text: string; offscreen?: boolean })
  | (BeatBase & { kind: 'note'; text: string })
  | (BeatBase & { kind: 'log'; lines: LogLine[]; shortLines?: number[]; demoLines?: number[] })
  | (BeatBase & { kind: 'memory'; heading: string; lines: string[]; shortLines?: number[]; demoLines?: number[] })
  | (BeatBase & { kind: 'doc'; variant: 'trades' | 'brief' | 'email'; heading: string; lines: string[] })
  | (BeatBase & { kind: 'card'; variant: 'disclaimer' | 'rules' | 'end'; seconds: number });

export interface CastMember {
  who: Person;
  /** The beat at which this person walks in; absent means present from the start. */
  enterAt?: string;
}

export interface Shot {
  id: string;
  layout: Layout;
  backdrop?: Backdrop;
  /** Story date and time, always on screen. */
  time?: string;
  cast?: CastMember[];
  /** A phone notification near the end of an exterior shot. */
  toast?: { title: string; body: string };
  beats: Beat[];
}

export interface Scene {
  number: number;
  title: string;
  shots: Shot[];
}

export const HOUSE_RULES = [
  'It reads records. It never moves money or places trades.',
  'Every rule it applies shows a citation and a date.',
  'A what-if is not a decision. It records only what the family decides.',
  "It writes down the family's reasons and does not re-argue a decision before the agreed revisit point.",
  'It says which questions need a CPA or a CFP® professional, and hands them over in writing.',
];

export const DISCLAIMER =
  'The Patels are a fictional family. Their records are made up. Nothing here is tax or investment advice.';

export const SCENES: Scene[] = [
  {
    number: 0,
    title: 'Opening',
    shots: [
      {
        id: 'open',
        layout: 'card',
        beats: [{ id: 'disclaimer', kind: 'card', variant: 'disclaimer', seconds: 3.5, short: true, demo: true }],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 1,
    title: 'The night shift',
    shots: [
      {
        id: 's1-house',
        layout: 'exterior',
        backdrop: 'house-dawn',
        time: 'Thu Dec 17, 2026 · 5:58 a.m.',
        toast: { title: 'Morning brief ready', body: '5 items, 2 with deadlines' },
        beats: [
          {
            id: 's1-log',
            kind: 'log',
            short: true,
            demo: AS_SHORT,
            shortLines: [0, 2, 4, 7],
            lines: [
              { t: '05:58', verb: 'start', text: 'weekly run · Patel household' },
              { t: '05:58', verb: 'read', text: 'ledger: new documents since last run (Dec 10)' },
              { t: '05:59', verb: 'read', text: "Devon's paystub, pay period 24 (Dec 11)" },
              { t: '05:59', verb: 'read', text: "statements: joint taxable, Maya's Roth IRA, Devon's IRA" },
              { t: '06:00', verb: 'read', text: `Oakridge Youth Care: ${F.carePayments} payments this year, ${F.careSpend}` },
              { t: '06:00', verb: 'rule', text: 'us-tax-2026 rules, updated Dec 2026' },
              { t: '06:02', verb: 'check', text: 'open items from November: 1 still open' },
              { t: '06:03', verb: 'found', text: '5 items, 2 with deadlines', emphasis: true },
              { t: '06:03', verb: 'write', text: 'morning brief' },
            ],
          },
        ],
      },
      {
        id: 's1-kitchen',
        layout: 'split',
        backdrop: 'kitchen',
        time: 'Thu Dec 17, 2026 · 7:10 a.m.',
        cast: [{ who: 'maya' }, { who: 'anika' }, { who: 'rohan' }, { who: 'devon', enterAt: 's1-maya' }],
        beats: [
          {
            id: 's1-brief',
            kind: 'chat',
            speaker: 'fortuna',
            text:
              `Morning. Five things from last night's run. Two have deadlines: a tax-loss harvest (by Dec 31) and a ${F.withholdingGap} gap in your tax withholding (by Jan 15). ` +
              'Two can wait: Devon is missing part of his 401(k) match, and a childcare tax rule changed. ' +
              `Still open from November: NVIDIA is ${F.nvdaNow} of your portfolio. Your limit is ${F.capPct}.`,
          },
          { id: 's1-maya', kind: 'say', speaker: 'maya', text: "It says you're missing part of your 401(k) match." },
          { id: 's1-devon', kind: 'say', speaker: 'devon', text: 'Since when?' },
        ],
      },
      {
        id: 's1-rules',
        layout: 'card',
        beats: [{ id: 'rules', kind: 'card', variant: 'rules', seconds: 9 }],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 2,
    title: 'Free money',
    shots: [
      {
        id: 's2-kitchen',
        layout: 'split',
        backdrop: 'kitchen',
        time: 'Thu Dec 17, 2026 · 7:20 a.m.',
        cast: [{ who: 'maya' }, { who: 'devon' }, { who: 'anika' }, { who: 'rohan' }],
        beats: [
          { id: 's2-q1', kind: 'chat', speaker: 'devon', text: "What's wrong with my 401(k)?" },
          {
            id: 's2-log',
            kind: 'log',
            lines: [
              { t: '07:20', verb: 'read', text: `Devon's paystub, pay period 24: contributing ${F.devonNowPct}` },
              { t: '07:20', verb: 'rule', text: `plan document: match is dollar for dollar up to ${F.matchCapPct}, paid per paycheck, no year-end true-up` },
              { t: '07:20', verb: 'compute', text: `match left behind: ${F.matchLeftBehind}/yr` },
              { t: '07:21', verb: 'check', text: `cash in 12 months: ${F.cashMonthsAt6} months of spending (${F.cashMonthsBase} without the change)` },
            ],
          },
          {
            id: 's2-a1',
            kind: 'chat',
            speaker: 'fortuna',
            text: `Your employer matches every dollar you put in, up to ${F.matchCapPct} of your pay. You put in ${F.devonNowPct}, so you leave ${F.matchLeftBehind} a year on the table. Going to ${F.matchCapPct} costs about ${F.costPerPaycheckAt6} a paycheck after tax.`,
          },
          { id: 's2-q2', kind: 'chat', speaker: 'devon', text: 'What if I go to 10?' },
          {
            id: 's2-a2',
            kind: 'chat',
            speaker: 'fortuna',
            text: `Same match; it stops at ${F.matchCapPct}. Ten percent saves more for retirement, but costs ${F.costPerPaycheckAt10} a paycheck, and in a year your cash would cover ${F.cashMonthsAt10} months of spending instead of 6. That's a what-if. I haven't recorded anything.`,
          },
          { id: 's2-q3', kind: 'chat', speaker: 'devon', text: "Six. Let's do six." },
          {
            id: 's2-a3',
            kind: 'chat',
            speaker: 'fortuna',
            text: `I can't change your payroll; you can. Benefits portal, then Retirement, then ${F.matchCapPct}. I'll check your first January paystub to make sure it took.`,
          },
          { id: 's2-note', kind: 'note', text: 'Devon changes it himself in the benefits portal.' },
          {
            id: 's2-memory',
            kind: 'memory',
            heading: 'DECISION · Dec 17, 2026 · Devon',
            lines: [
              `401(k) from ${F.devonNowPct} to ${F.matchCapPct} of pay. Changed by Devon in the benefits portal.`,
              'Follow-up: confirm on the first January paystub.',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 3,
    title: 'The rule changed',
    shots: [
      {
        id: 's3-living',
        layout: 'split',
        backdrop: 'living',
        time: 'Thu Dec 17, 2026 · 8:45 p.m.',
        cast: [{ who: 'maya' }],
        beats: [
          { id: 's3-q1', kind: 'chat', speaker: 'maya', text: 'You said a childcare rule changed?' },
          {
            id: 's3-log1',
            kind: 'log',
            lines: [
              { t: '20:45', verb: 'rule', text: `irc-21-dependent-care · P.L. 119-21 · Dependent Care FSA limit ${F.dcfsaLimit} from 2026`, emphasis: true },
              { t: '20:45', verb: 'read', text: `Oakridge Youth Care: ${F.careSpend} paid in 2026, 2 children under 13` },
              { t: '20:46', verb: 'compute', text: `2026 credit: ${F.creditRate} of the ${F.creditCap} cap = ${F.credit2026}` },
              { t: '20:46', verb: 'compute', text: `${F.fsaElection} FSA through Devon's payroll: income tax ${F.fsaIncomeTax} + payroll tax ${F.fsaPayrollTax} = ${F.fsaTotal}` },
              { t: '20:46', verb: 'read', text: "Devon's benefits: 2027 enrollment closed Nov 20, no FSA elected" },
            ],
          },
          {
            id: 's3-a1',
            kind: 'chat',
            speaker: 'fortuna',
            text: `Yes. A 2025 law raised the Dependent Care FSA limit from ${F.dcfsaOldLimit} to ${F.dcfsaLimit}, starting this year. For 2026 you'll claim the childcare credit: ${F.credit2026}. Putting ${F.fsaElection} a year into the FSA through Devon's payroll would save about ${F.fsaTotal} instead. That's ${F.fsaGainOverCredit} more.`,
          },
          { id: 's3-q2', kind: 'chat', speaker: 'maya', text: 'Why is the credit so small?' },
          {
            id: 's3-a2',
            kind: 'chat',
            speaker: 'fortuna',
            text: `At your income it's ${F.creditRate} of up to ${F.creditCap} of care. The new law raised the rate for lower incomes, not yours.`,
          },
          { id: 's3-q3', kind: 'chat', speaker: 'maya', text: 'Can we sign up now?' },
          {
            id: 's3-a3',
            kind: 'chat',
            speaker: 'fortuna',
            text: "Not easily. Devon's 2027 enrollment closed in November. Some events allow a mid-year change, like a new care provider; otherwise it waits for next fall. I've put it on the list for your CPA.",
          },
          {
            id: 's3-q4',
            kind: 'chat',
            speaker: 'maya',
            text: `And the ${F.withholdingGap} by January 15?`,
          },
          {
            id: 's3-log2',
            kind: 'log',
            demo: true,
            demoLines: [0, 1],
            lines: [
              { t: '20:48', verb: 'rule', text: `IRS Form 1040-ES: prior-year AGI over $150,000 → safe harbor is ${F.safeHarborPct} of last year's tax`, emphasis: true },
              { t: '20:48', verb: 'compute', text: `${F.safeHarborPct} of ${F.priorYearTax} = ${F.safeHarborRequired} · withholding on track for ${F.withholdingProjected} (${F.withholdingPct})` },
              { t: '20:49', verb: 'read', text: "Devon's payroll calendar: next paycheck Dec 24" },
            ],
          },
          {
            id: 's3-a4',
            kind: 'chat',
            speaker: 'fortuna',
            demo: `About the January 15 deadline: because you earned over $150,000 last year, you need ${F.safeHarborPct} of last year's tax withheld to avoid a penalty. You're at ${F.withholdingPct}. The cleanest fix is ${F.withholdingGap} of extra withholding on Devon's Dec 24 paycheck.`,
            text: `Because you earned over $150,000 last year, avoiding the underpayment penalty takes ${F.safeHarborPct} of last year's tax, not 100%. You're on track for ${F.withholdingPct}. The cleanest fix is ${F.withholdingGap} of extra withholding on Devon's Dec 24 paycheck: the IRS treats withholding as paid evenly all year. An estimated payment by January 15 also works, but may leave a small penalty for the earlier quarters.`,
          },
          { id: 's3-maya', kind: 'say', speaker: 'maya', text: 'Devon, can you change your withholding tonight?', demo: true },
          { id: 's3-devon', kind: 'say', speaker: 'devon', text: 'On it.', offscreen: true, demo: true },
          { id: 's3-a5', kind: 'chat', speaker: 'fortuna', text: "I'll check his Dec 24 paystub." },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 4,
    title: 'Its own mistake',
    shots: [
      {
        id: 's4-dining',
        layout: 'split',
        backdrop: 'dining',
        time: 'Thu Dec 17, 2026 · 9:10 p.m.',
        cast: [{ who: 'maya' }],
        beats: [
          {
            id: 's4-q1',
            kind: 'chat',
            speaker: 'maya',
            short: 'Draft the trades for the harvest and the rebalance.',
            demo: AS_SHORT,
            text: "OK. The harvest, and the rebalance you suggested in November. Draft the trades and I'll place them in the morning.",
          },
          {
            id: 's4-log',
            kind: 'log',
            short: true,
            demo: AS_SHORT,
            shortLines: [1, 2, 3, 4],
            lines: [
              { t: '21:10', verb: 'draft', text: `harvest: sell ${F.tlhShares} VXUS in joint taxable, loss ${F.tlhLoss}` },
              { t: '21:10', verb: 'draft', text: `rebalance phase 1, Maya's Roth IRA: sell ${F.sellVgt} VGT, buy ${F.buyVti} VTI + ${F.buyIntl} VXUS` },
              { t: '21:11', verb: 'check', text: 'tlh-guard: 61-day window, all 6 accounts, including pending drafts' },
              {
                t: '21:11',
                verb: 'CONFLICT',
                text: 'phase 1 buys VXUS in an IRA within 30 days of the VXUS loss sale → loss disallowed for good (Rev. Rul. 2008-5)',
                tone: 'conflict',
                emphasis: true,
              },
              { t: '21:11', verb: 'revise', text: 'phase 1: VXUS → IXUS (tracks a different index)' },
              { t: '21:11', verb: 'check', text: "tlh-guard: Devon's IRA reinvests VXUS dividends, next one Dec 28 → flag" },
              { t: '21:12', verb: 'check', text: 'tlh-guard: clear after changes', tone: 'ok' },
            ],
          },
          {
            id: 's4-a1',
            kind: 'chat',
            speaker: 'fortuna',
            demo: AS_SHORT,
            short: `My first draft had a mistake. Buying VXUS in your Roth IRA would have cancelled the ${F.tlhLoss} loss for good. I've switched it to IXUS.`,
            text: `Before you place these: my first draft had a mistake. The rebalance bought VXUS in your Roth IRA, and that would have cancelled the ${F.tlhLoss} loss for good. I've switched it to IXUS, a similar fund on a different index. Also, turn off dividend reinvestment for VXUS in Devon's IRA before December 28.`,
          },
          { id: 's4-maya', kind: 'say', speaker: 'maya', text: 'You checked your own homework.' },
          {
            id: 's4-a2',
            kind: 'chat',
            speaker: 'fortuna',
            text: `The harvest saves about ${F.tlhBenefit2026} on this year's taxes, and ${F.tlhCarryforward} carries forward. Your CPA should confirm IXUS counts as different; it's on the list.`,
          },
          {
            id: 's4-trades',
            kind: 'doc',
            variant: 'trades',
            heading: 'TRADES FOR MAYA TO PLACE · Fortuna does not place trades',
            lines: [
              `1. Joint taxable: sell ${F.tlhShares} VXUS (lot ${F.tlhLot}), by Dec 31; buy IXUS with the proceeds`,
              `2. Maya's Roth IRA: sell ${F.sellVgt} VGT; buy ${F.buyVti} VTI and ${F.buyIntl} IXUS`,
              "3. Devon's IRA: turn off VXUS dividend reinvestment, before Dec 28",
              '4. Every account: no VXUS purchases through Jan 17, 2027',
            ],
          },
          {
            id: 's4-a3',
            kind: 'chat',
            speaker: 'fortuna',
            text: `That's phase 1. After it, NVIDIA is still ${F.nvdaPhase1} of your portfolio. Phase 2 gets it to ${F.nvdaPhase2.replace('.0', '')}, but it means selling your NVIDIA and Apple shares.`,
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 5,
    title: "We're keeping it",
    shots: [
      {
        id: 's5-kitchen',
        layout: 'split',
        backdrop: 'kitchen',
        time: 'Fri Dec 18, 2026 · 7:30 a.m.',
        cast: [{ who: 'maya' }, { who: 'devon' }],
        beats: [
          { id: 's5-note', kind: 'note', text: 'Maya has just placed the phase 1 trades.' },
          {
            id: 's5-q1',
            kind: 'chat',
            speaker: 'devon',
            short: "We're not selling the NVIDIA shares.",
            demo: AS_SHORT,
            text: "About phase 2. We're not selling the NVIDIA shares.",
          },
          {
            id: 's5-log',
            kind: 'log',
            short: true,
            demo: AS_SHORT,
            shortLines: [0, 2],
            lines: [
              { t: '07:31', verb: 'read', text: `memory: limit of ${F.capPct} per company (set Nov 3)` },
              { t: '07:31', verb: 'compute', text: `without phase 2: NVIDIA ${F.nvdaPhase1}, Apple ${F.aaplPhase1}` },
              { t: '07:31', verb: 'compute', text: `30% tech drop: ${F.techDropAfterPhase1} (${F.techDropAfterPhase2} with phase 2)` },
              { t: '07:31', verb: 'compute', text: `phase 2 gain ${F.phase2Gain} → tax about ${F.phase2Tax}` },
            ],
          },
          {
            id: 's5-a1',
            kind: 'chat',
            speaker: 'fortuna',
            short: 'OK. Can I ask why?',
            demo: AS_SHORT,
            text: 'OK. Can I ask why? It changes what I do next.',
          },
          { id: 's5-q2', kind: 'chat', speaker: 'devon', text: "They're from my first job. I believe in the company.", short: true, demo: true },
          { id: 's5-q3', kind: 'chat', speaker: 'maya', text: `And I don't want a ${F.phase2TaxRounded} tax bill this year.` },
          {
            id: 's5-a2',
            kind: 'chat',
            speaker: 'fortuna',
            demo: AS_SHORT,
            short: `Then you're accepting NVIDIA at ${F.nvdaPhase1}, over your ${F.capPct} limit: about ${F.techDropDifference} more lost in a 30% tech drop. An exception, or should I raise your limit?`,
            text: `Then here's what you're accepting. NVIDIA stays at ${F.nvdaPhase1} and Apple at ${F.aaplPhase1}, both over your ${F.capPct} limit. In a 30% tech drop you'd lose about ${F.techDropDifference} more. In return, no tax bill this year. Is this an exception, or should I raise your limit?`,
          },
          { id: 's5-q4', kind: 'chat', speaker: 'maya', text: 'Exception. Keep the limit.', short: true, demo: true },
          {
            id: 's5-a3',
            kind: 'chat',
            speaker: 'fortuna',
            text: `Then that's how I'll write it. I won't bring it up again unless NVIDIA passes ${F.revisitPct} of your portfolio, about a ${F.riseToRevisit} rise, or at your March review.`,
          },
          { id: 's5-devon', kind: 'chat', speaker: 'devon', text: 'Fair.' },
          {
            id: 's5-memory',
            kind: 'memory',
            short: true,
            demo: AS_SHORT,
            shortLines: [0, 1, 2, 5, 6],
            heading: 'DECISION · Dec 18, 2026 · Maya and Devon',
            lines: [
              'Keep the NVIDIA and Apple shares. Skip phase 2.',
              `An exception to the ${F.capPct} limit. The limit stays.`,
              'Why, in their words: “They’re from my first job. I believe in the company.”',
              `“I don’t want a ${F.phase2TaxRounded} tax bill this year.”`,
              `Trade-offs accepted: NVIDIA ${F.nvdaPhase1}, Apple ${F.aaplPhase1}; about ${F.techDropDifference} more loss in a 30% tech drop`,
              `Revisit if: NVIDIA passes ${F.revisitPct} of the portfolio (about +${F.riseToRevisit}), or at the Mar 31, 2027 review`,
              'Until then: don’t propose selling these shares',
              'Because tax is one reason: watch for losses that could offset this gain later',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 6,
    title: 'For the professionals',
    shots: [
      {
        id: 's6-kitchen',
        layout: 'split',
        backdrop: 'kitchen',
        time: 'Fri Dec 18, 2026 · 8:00 a.m.',
        cast: [{ who: 'maya' }],
        beats: [
          { id: 's6-q1', kind: 'chat', speaker: 'maya', text: 'Can you put all this together for Priya?' },
          {
            id: 's6-log',
            kind: 'log',
            demo: true,
            demoLines: [1],
            lines: [
              { t: '08:00', verb: 'write', text: 'brief for Priya Shah, CPA: decisions, open questions, sources' },
              { t: '08:01', verb: 'draft', text: 'email to Priya, brief attached · left for Maya to send' },
            ],
          },
          {
            id: 's6-brief',
            kind: 'doc',
            variant: 'brief',
            heading: 'HOUSEHOLD BRIEF · Patel · Dec 18, 2026',
            lines: [
              "Prepared by Fortuna, Berth's AI agent, from the family's records",
              'Decided this week',
              `· Devon's 401(k) raised from ${F.devonNowPct} to ${F.matchCapPct} (Dec 17)`,
              `· ${F.withholdingGap} extra withholding on Devon's Dec 24 paycheck (Dec 17)`,
              `· Sold ${F.tlhShares} VXUS for a ${F.tlhLoss} loss; phase 1 rebalance in Maya's Roth IRA (Dec 18)`,
              `· NVIDIA and Apple shares kept as an exception to the ${F.capPct} limit (Dec 18)`,
              'Questions for you',
              '1. Is IXUS “substantially identical” to VXUS for the wash-sale rule?',
              `2. Does the extra withholding bring 2026 to ${F.safeHarborPct} of 2025 tax?`,
              '3. Can Devon elect a Dependent Care FSA during 2027, or is 2028 the first chance?',
              'Not tax, legal or investment advice. Every figure needs your review.',
            ],
          },
          {
            id: 's6-a1',
            kind: 'chat',
            speaker: 'fortuna',
            demo: true,
            text: "Here's a draft email to Priya, with the brief attached. Send it when you're ready; I don't send anything myself.",
          },
          {
            id: 's6-email',
            kind: 'doc',
            variant: 'email',
            demo: true,
            heading: 'DRAFT EMAIL · for Maya to review and send',
            lines: [
              'To: Priya Shah, CPA',
              'Subject: Patel household: December decisions and 3 questions',
              `Attached: Household brief · Dec 18, 2026`,
              'Hi Priya,',
              "Our brief for this week is attached: four decisions, and three questions we'd like you to confirm before year-end.",
              'Thanks, Maya',
            ],
          },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 7,
    title: 'January',
    shots: [
      {
        id: 's7-house',
        layout: 'exterior',
        backdrop: 'house-snow',
        time: 'Tue Jan 12, 2027 · 6:00 a.m.',
        toast: { title: 'Morning note ready', body: 'Everything from December went through' },
        beats: [
          {
            id: 's7-log',
            kind: 'log',
            short: true,
            shortLines: [0, 1, 3, 4],
            lines: [
              { t: '06:00', verb: 'start', text: 'weekly run · Patel household' },
              { t: '06:00', verb: 'check', text: `Devon's 401(k): Jan 8 paystub shows ${F.matchCapPct} ✓ match ${F.matchPerPaycheckAfter} a paycheck (was ${F.matchPerPaycheckBefore})`, tone: 'ok' },
              { t: '06:01', verb: 'check', text: `withholding: Dec 24 paystub, extra ${F.withholdingGap} ✓ 2026 at ${F.safeHarborPct} of 2025 tax`, tone: 'ok' },
              { t: '06:01', verb: 'check', text: 'VXUS: no purchases in any account ✓ window ends Jan 17', tone: 'ok' },
              { t: '06:01', verb: 'check', text: `memory: NVIDIA 9.6%, revisit at ${F.revisitPct} → nothing to raise`, emphasis: true },
              { t: '06:02', verb: 'write', text: 'morning note' },
            ],
          },
        ],
      },
      {
        id: 's7-kitchen',
        layout: 'split',
        backdrop: 'kitchen',
        time: 'Tue Jan 12, 2027 · 7:10 a.m.',
        cast: [{ who: 'devon' }, { who: 'rohan' }],
        beats: [
          {
            id: 's7-a1',
            kind: 'chat',
            speaker: 'fortuna',
            text: `Morning. Everything from December went through. Your 401(k) match is now ${F.matchPerPaycheckAfterRounded} a paycheck, and your withholding clears the ${F.safeHarborPct} line. VXUS is fine to buy again after January 17.`,
          },
          { id: 's7-note', kind: 'note', text: "Devon pockets the phone and picks up Rohan's lunchbox." },
        ],
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    number: 8,
    title: 'End',
    shots: [{ id: 'end', layout: 'card', beats: [{ id: 'end', kind: 'card', variant: 'end', seconds: 4.5, short: true, demo: true }] }],
  },
];
