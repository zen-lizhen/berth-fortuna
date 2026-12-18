import { AgentAlert, ChecklistItem, JournalEntry } from '../types';
import {
  CASH_SWEEP,
  CO_529,
  DCFSA_GAIN_OVER_CREDIT,
  DEPENDENT_CARE,
  EXPOSURE_NOW,
  EXPOSURE_PHASE1,
  EXPOSURE_PHASE2,
  HOUSEHOLD,
  HOLDINGS_NOW,
  MARGINAL_INCOME_TAX,
  MAYA_401K_EMPLOYEE,
  PHASE2_TAX,
  PLAN_401K,
  POLICY,
  PRT03,
  PRT04,
  REBALANCE,
  SAFE_HARBOR,
  STACKED_LTCG_RATE,
  TAX02,
  TLH,
  ben01Figures,
  pct1,
  roundTo100,
  simulateDevon401k,
  usd,
  usdK,
  usdSigned,
} from '../lib/model';

const ratePct = (r: number) => `${r.toFixed(1)}%`;
const taxRate = `${(MARGINAL_INCOME_TAX * 100).toFixed(1)}%`;
const ltcgRate = `${(STACKED_LTCG_RATE * 100).toFixed(1)}%`;

/**
 * Builds the four alerts. BEN-01 depends on the 401(k) rate the user has
 * *applied* (never the live simulator preview).
 */
export function buildAlerts(appliedRatePct: number): AgentAlert[] {
  const s = simulateDevon401k(appliedRatePct);
  const ben = ben01Figures(appliedRatePct);
  const now = EXPOSURE_NOW;
  const p1 = EXPOSURE_PHASE1;
  const p2 = EXPOSURE_PHASE2;

  return [
    {
      id: 'alert-tlh-vxus',
      code: 'PRT-03',
      plainTitle: 'Tax-loss harvest: sell a fund that is down, buy a similar one, lower 2026 tax',
      valueKind: '2026 tax + future years',
      category: 'portfolio',
      severity: 'high',
      tourOrder: 1,
      tourHint:
        'Earliest deadline. Note the wash-sale guard: it checks past purchases and the agent’s own pending proposals.',
      deadline: `Sell by ${TLH.sellBy} · pause reinvestment before ${TLH.exDividendDate}`,
      title: 'Tax-loss harvest candidate (wash-sale checked)',
      subtitle: `VXUS lot #${TLH.lot} in the joint taxable account is down ${usd(TLH.loss)}. Tax-loss harvesting means selling it, booking the loss for tax, and buying a similar but not identical fund (IXUS) to keep the same kind of exposure: about ${usd(TLH.benefit2026)} less 2026 tax, plus ${usd(TLH.carryforward)} of loss carried forward.`,
      headlineValue: PRT03.headline,
      ruleTag: 'IRC §1091 wash-sale rule · specific-lot sale',
      ledgerRef: `mifo:lots/taxable-vxus-${TLH.lot.split('-')[1]}`,
      evidence: [
        {
          label: 'Harvestable lot',
          value: `${TLH.shares} sh VXUS (cost $${TLH.basisPerShare.toFixed(2)} → $${TLH.pricePerShare.toFixed(2)})`,
          source: 'Joint taxable lot',
        },
        { label: 'Unrealized loss', value: `-${usd(TLH.loss)} (short-term)`, source: 'Snapshot price' },
        {
          label: 'Wash-sale scan, last 30 days',
          value: '0 VXUS purchases in 6 accounts',
          source: 'IRAs, 401(k)s, HSA, taxable',
        },
        {
          label: 'Pending proposals',
          value: 'PRT-04 buys IXUS, not VXUS',
          source: 'Cross-alert check',
        },
        {
          label: 'Dividend reinvestment',
          value: `On in 2 accounts · ex-dividend ${TLH.exDividendDate}`,
          source: "Joint taxable + Devon's traditional IRA",
        },
      ],
      impacts: [
        {
          dimension: 'Take-home pay',
          value: '$0 cash needed',
          tone: 'neutral',
          detail: 'Sell and buy happen inside the same account',
        },
        {
          dimension: 'Taxes',
          value: `-${usd(TLH.benefit2026)} in 2026`,
          tone: 'positive',
          detail: `$3,000 of the loss offsets ordinary income at ${taxRate}; ${usd(TLH.carryforward)} carries forward to later years`,
        },
        {
          dimension: 'Risk',
          value: 'Similar exposure',
          tone: 'neutral',
          detail: 'IXUS follows a different index (MSCI vs FTSE) with similar international holdings',
        },
        {
          dimension: 'Future reserves',
          value: 'Tax deferral',
          tone: 'neutral',
          detail: 'The new lot has a lower cost basis, so more gain is taxed when it is eventually sold',
        },
      ],
      actionTitle: `Pause VXUS reinvestment, sell lot #${TLH.lot.split('-')[1]} by specific lot, buy IXUS`,
      actionSteps: [
        `Turn off VXUS dividend reinvestment in the joint taxable account and in Devon's traditional IRA before ${TLH.exDividendDate}. A VXUS purchase inside an IRA within 30 days would permanently cancel part of the loss.`,
        `Sell lot #${TLH.lot.split('-')[1]} (${TLH.shares} sh VXUS) by specific lot and buy about ${usd(TLH.proceeds)} of IXUS the same day.`,
        `Don't buy VXUS in any household account for 30 days after the sale (through ${TLH.noRebuyThrough} if sold Dec 17).`,
      ],
      professionalRole: 'CPA and CFP® professional',
      professionalNote:
        'Confirm VXUS (FTSE index) → IXUS (MSCI index) is not “substantially identical”, and how the loss nets against any other 2026 gains.',
      professionalQuestions: [
        `Are there 2026 realized gains outside the imported statements that this ${usd(TLH.loss)} loss would offset first?`,
        `If PRT-04 Phase 2 gains are realized in 2026, the loss nets against them first (about ${usd(TLH.benefitIfNettedAgainstGains)} at ${ltcgRate}) instead of ${usd(TLH.benefit2026)} now plus a carryforward. Which year is better?`,
      ],
      widgetType: 'tlh-swap',
    },
    {
      id: 'alert-401k-match',
      code: 'BEN-01',
      plainTitle: '401(k) (workplace retirement plan): collect the full employer match',
      valueKind: 'Recurring, per year',
      category: 'benefits',
      severity: 'high',
      tourOrder: 2,
      tourHint:
        'Drag the slider: it is a preview only. Headline numbers change only when you press Apply.',
      deadline: 'Every paycheck below 6% loses match for good',
      title: '401(k) employer match shortfall',
      subtitle: `Devon puts ${ratePct(PLAN_401K.devonCurrentPct)} of pay into the 401(k) (a US workplace retirement account), but the employer matches up to ${ratePct(PLAN_401K.matchCapPct)} each paycheck, with no year-end catch-up. That leaves ${usd(simulateDevon401k(PLAN_401K.matchCapPct).deltaMatch)}/yr of employer match uncollected.`,
      headlineValue: ben.headline,
      ruleTag: 'Plan document §4.2 · IRS §402(g) 2026 limit',
      ledgerRef: 'mifo:payroll/devon-2026-pp24',
      evidence: [
        {
          label: "Devon's current contribution",
          value: `${ratePct(PLAN_401K.devonCurrentPct)} (${usd(s.currentEmp)}/yr)`,
          source: 'Paystub PP24',
        },
        {
          label: 'Employer match formula',
          value: `100% up to ${ratePct(PLAN_401K.matchCapPct)} (${usd((HOUSEHOLD.devonSalary * PLAN_401K.matchCapPct) / 100)})`,
          source: 'Plan document (SPD)',
        },
        { label: 'Year-end catch-up (true-up)', value: 'None: match is per paycheck', source: 'Plan document (SPD)' },
        {
          label: 'Marginal income-tax rate',
          value: `${taxRate} (24% federal + 4.4% Colorado)`,
          source: HOUSEHOLD.rulesVersion,
        },
      ],
      impacts: [
        {
          dimension: 'Take-home pay',
          value: `${usd(s.perPaycheckTakeHomeChange)} per paycheck`,
          tone: 'caution',
          detail: `${usd(s.monthlyTakeHomeChange)}/mo after the pre-tax effect`,
        },
        {
          dimension: 'Taxes',
          value: ben.deferred,
          tone: 'positive',
          detail: 'Pre-tax contributions lower income tax now; withdrawals are taxed later',
        },
        {
          dimension: 'Risk',
          value: 'No new market risk',
          tone: 'neutral',
          detail: "The match is invested in Devon's current fund mix; check the plan's vesting schedule",
        },
        {
          dimension: 'Future reserves',
          value: `${usdSigned(roundTo100(s.tenYearDelta))} in 10 yrs`,
          tone: 'positive',
          detail: `Assumes 7% real return; cash reserve still reaches ${s.reserve12MoMonths.toFixed(1)} months in 12 months`,
        },
      ],
      actionTitle: `Raise Devon's 401(k) contribution from ${ratePct(PLAN_401K.devonCurrentPct)} to ${ratePct(appliedRatePct)}`,
      actionSteps: [
        "Log in to the employer's HR or 401(k) portal yourself. Groundwork never holds passwords.",
        `Change the pre-tax contribution from ${ratePct(PLAN_401K.devonCurrentPct)} to ${ratePct(appliedRatePct)} starting next pay cycle. At most one 2026 paycheck remains, so most of the value lands in 2027.`,
        `On the next paystub, check the employer match goes from ${usd(s.matchPerPaycheckNow)} to ${usd(s.matchPerPaycheckSim)} per paycheck.`,
      ],
      professionalRole: 'CFP® professional',
      professionalNote: `Confirm the pre-tax vs. Roth split at the 24% federal bracket, and the cash-reserve pacing (${s.reserve12MoMonths.toFixed(1)} vs 6.0 months after 12 months).`,
      professionalQuestions: [
        'At 24% federal + 4.4% Colorado, should the extra contribution stay pre-tax or go partly to a Roth 401(k)?',
        'Is reaching the 6-month cash reserve a few weeks later acceptable given job stability?',
      ],
      widgetType: 'match-sim',
    },
    {
      id: 'alert-tax-credit',
      code: 'TAX-02',
      plainTitle: 'Childcare credit for 2026, then a Dependent Care FSA (pre-tax childcare account)',
      valueKind: 'One-time, 2026 return',
      category: 'tax',
      severity: 'high',
      tourOrder: 3,
      tourHint:
        'Switch the widget to “Next plan year”: the agent uses the new $7,500 Dependent Care FSA limit.',
      deadline: '2026 tax return · next benefits enrollment',
      title: 'Unclaimed child & dependent care credit (Form 2441)',
      subtitle: `${usd(DEPENDENT_CARE.careSpend)} paid to ${DEPENDENT_CARE.provider} (${DEPENDENT_CARE.payments} payments) qualifies for the 2026 childcare credit but isn't tagged for the return yet: ${usd(DEPENDENT_CARE.credit2026)}. Next plan year, a Dependent Care FSA (a pre-tax account for childcare, now up to ${usd(DEPENDENT_CARE.dcfsaLimit)}) would be worth about ${usd(DEPENDENT_CARE.dcfsaTotal)}/yr.`,
      headlineValue: TAX02.headline,
      ruleTag: 'IRC §21 · Form 2441 · IRC §129 (DCFSA)',
      ledgerRef: 'mifo:expenses/childcare-2026',
      evidence: [
        {
          label: 'Childcare payments found',
          value: `${usd(DEPENDENT_CARE.careSpend)} (${DEPENDENT_CARE.payments} payments)`,
          source: DEPENDENT_CARE.provider,
        },
        { label: 'Qualifying children', value: '2 under age 13', source: 'Household profile' },
        { label: '2026 Dependent Care FSA election', value: '$0', source: 'Both paystubs' },
        {
          label: '2026 credit',
          value: `20% × ${usd(DEPENDENT_CARE.creditExpenseCap)} cap = ${usd(DEPENDENT_CARE.credit2026)}`,
          source: 'IRC §21 (20% rate at this income)',
        },
        {
          label: 'Dependent Care FSA limit',
          value: `${usd(DEPENDENT_CARE.dcfsaLimit)} from 2026 (was ${usd(DEPENDENT_CARE.oldDcfsaLimit)})`,
          source: '2025 reconciliation law',
        },
      ],
      impacts: [
        {
          dimension: 'Take-home pay',
          value: `${usdSigned(DEPENDENT_CARE.credit2026)} at filing`,
          tone: 'positive',
          detail: 'A bigger refund or smaller balance due on the 2026 return',
        },
        {
          dimension: 'Taxes',
          value: `-${usd(DEPENDENT_CARE.credit2026)} federal (2026)`,
          tone: 'positive',
          detail: 'A credit reduces tax dollar for dollar',
        },
        {
          dimension: 'Risk',
          value: 'Keep provider records',
          tone: 'neutral',
          detail: "Needs the provider's tax ID and annual statement",
        },
        {
          dimension: 'Future reserves',
          value: TAX02.nextYear,
          tone: 'positive',
          detail: `${usd(DEPENDENT_CARE.dcfsaIncomeTax)} income tax + ${usd(DEPENDENT_CARE.dcfsaFica)} payroll tax via Devon's pay: ${usdSigned(DCFSA_GAIN_OVER_CREDIT)}/yr more than the credit`,
        },
      ],
      actionTitle: `Tag the ${DEPENDENT_CARE.payments} ${DEPENDENT_CARE.provider} payments for Form 2441 and plan a ${usd(DEPENDENT_CARE.dcfsaElection)} Dependent Care FSA`,
      actionSteps: [
        `Approve the #form-2441 tag on the ${DEPENDENT_CARE.payments} ${DEPENDENT_CARE.provider} payments (${usd(DEPENDENT_CARE.careSpend)}).`,
        `Download ${DEPENDENT_CARE.provider}'s annual statement with its tax ID (EIN XX-XXX0482) for the CPA packet.`,
        `Check whether Devon's 2027 enrollment window is still open or a qualifying life event applies. If not, set a reminder for the Nov 2027 enrollment (plan year 2028).`,
      ],
      professionalRole: 'CPA',
      professionalNote: `Confirm the June–July day camp qualifies (no overnight camps) and that the ${usd(DEPENDENT_CARE.dcfsaLimit)} Dependent Care FSA limit and the 20% credit rate apply to this household.`,
      professionalQuestions: [
        `Does all ${usd(DEPENDENT_CARE.careSpend)} paid to ${DEPENDENT_CARE.provider}, including the June–July day camp, qualify for Form 2441?`,
        `Next plan year, should Devon elect ${usd(DEPENDENT_CARE.dcfsaElection)} in the Dependent Care FSA (leaving no credit) instead of claiming the ${usd(DEPENDENT_CARE.credit2026)} credit?`,
      ],
      widgetType: 'tax-credit-compare',
    },
    {
      id: 'alert-etf-concentration',
      code: 'PRT-04',
      plainTitle: 'ETF look-through: count the stocks inside funds to find hidden concentration',
      valueKind: 'Risk (no dollar value)',
      category: 'portfolio',
      severity: 'high',
      tourOrder: 4,
      tourHint:
        'Open “Plan” in the chart: Phase 1 alone is not enough. The agent shows what is left instead of overclaiming.',
      deadline: 'No deadline · largest risk',
      title: 'Hidden concentration inside funds (ETF look-through)',
      subtitle: `Counting the companies inside the household's funds (ETF look-through), VTI, QQQ and VGT plus legacy company stock put NVDA at ${PRT04.nvdaNow} of the portfolio (policy cap ${pct1(POLICY.singleIssuerCapPct)}), AAPL at ${pct1(now.issuers.AAPL.pct)}, and tech at ${pct1(now.techPct)} (target ${pct1(POLICY.techTargetPct)} ± ${POLICY.techBandPts} pts).`,
      headlineValue: PRT04.headline,
      ruleTag: 'Household investment policy v1.2 · look-through',
      ledgerRef: 'mifo:holdings/lookthrough-2026Q4',
      evidence: [
        {
          label: 'NVDA as the brokerage shows it',
          value: `${pct1((HOLDINGS_NOW.find((h) => h.ticker === 'NVDA')!.value / now.total) * 100)} (${usd(HOLDINGS_NOW.find((h) => h.ticker === 'NVDA')!.value)})`,
          source: 'Brokerage holdings view',
        },
        {
          label: 'NVDA counting fund holdings',
          value: `${PRT04.nvdaNow} (${usd(now.issuers.NVDA.dollars)})`,
          source: 'Direct + inside VTI, QQQ, VGT',
        },
        {
          label: 'Top 3 companies combined',
          value: `${pct1(now.top3Pct)} (NVDA, AAPL, MSFT)`,
          source: 'Fund constituent weights',
        },
        {
          label: 'Tech sector',
          value: `${pct1(now.techPct)} vs ${pct1(POLICY.techTargetPct)} target (± ${POLICY.techBandPts} pts)`,
          source: 'Household investment policy v1.2',
        },
      ],
      impacts: [
        {
          dimension: 'Take-home pay',
          value: '$0 cash needed',
          tone: 'neutral',
          detail: 'Both phases swap holdings inside existing accounts',
        },
        {
          dimension: 'Taxes',
          value: `$0 (Phase 1) · ≈${usd(PHASE2_TAX.tax)} (Phase 2)`,
          tone: 'caution',
          detail: `Phase 2 realizes ${usd(PHASE2_TAX.gain)} of long-term gains at ${ltcgRate} (15% federal + 3.8% investment-income tax + 4.4% Colorado), before any loss offsets`,
        },
        {
          dimension: 'Risk',
          value: `Top 3: ${pct1(now.top3Pct)} → ${pct1(p2.top3Pct)}`,
          tone: 'positive',
          detail: `Tech ${pct1(now.techPct)} → ${pct1(p2.techPct)} after both phases (${pct1(p1.techPct)} after Phase 1 alone)`,
        },
        {
          dimension: 'Future reserves',
          value: `${usdK(now.techShock30)} → ${usdK(p2.techShock30)}`,
          tone: 'positive',
          detail: 'Estimated loss in a 30% tech drop, now vs after both phases',
        },
      ],
      actionTitle:
        "Phase 1: swap VGT for VTI + IXUS inside Maya's Roth IRA. Phase 2, after professional review: sell the legacy NVDA and AAPL lots.",
      actionSteps: [
        `Phase 1 ($0 tax): in ${REBALANCE.phase1.account}, sell ${usd(REBALANCE.phase1.sellVgt)} of VGT and buy ${usd(REBALANCE.phase1.buyVti)} VTI + ${usd(REBALANCE.phase1.buyIxus)} IXUS. IXUS, not VXUS, so PRT-03's harvested loss stays valid.`,
        `Phase 1 alone leaves NVDA at ${PRT04.nvdaPhase1} and tech at ${pct1(p1.techPct)}, still outside policy.`,
        `Phase 2 (≈${usd(PHASE2_TAX.tax)} tax): sell the legacy NVDA lot (${usd(REBALANCE.phase2.nvdaLot.value)}) and AAPL lot (${usd(REBALANCE.phase2.aaplLot.value)}), buy ${usd(REBALANCE.phase2.buyVti)} VTI. Result: NVDA ${PRT04.nvdaPhase2}, AAPL ${pct1(p2.issuers.AAPL.pct)}, MSFT ${pct1(p2.issuers.MSFT.pct)}, tech ${pct1(p2.techPct)}.`,
      ],
      professionalRole: 'CFP® professional',
      professionalNote:
        'Both spouses work in tech, so their jobs and their portfolio rise and fall together. Review whether the tech target should be lower, and whether to give appreciated shares instead of selling them.',
      professionalQuestions: [
        'Given both incomes come from tech, should the household tech target drop from 28% to 25%?',
        `Instead of realizing ${usd(PHASE2_TAX.gain)} of gains in Phase 2, should some NVDA shares go to a donor-advised fund? Is part of the AAPL ESPP gain ordinary income?`,
      ],
      widgetType: 'etf-lookthrough',
    },
  ];
}

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  // Benefits
  {
    id: 'chk-ben-1',
    pillar: 'benefits',
    title: '401(k) employer match',
    summary: `Devon at ${PLAN_401K.devonCurrentPct.toFixed(1)}% vs ${PLAN_401K.matchCapPct.toFixed(1)}% match, no catch-up: ${usd(simulateDevon401k(PLAN_401K.matchCapPct).deltaMatch)}/yr gap`,
    status: 'action',
    linkedAlertId: 'alert-401k-match',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-ben-2',
    pillar: 'benefits',
    title: 'HSA family limit',
    summary: 'On pace for the $8,750 family limit (2026)',
    status: 'optimal',
    lastChecked: 'Dec 15',
  },
  {
    id: 'chk-ben-3',
    pillar: 'benefits',
    title: "Maya's 401(k) annual limit",
    summary: `13.0% of ${usd(HOUSEHOLD.mayaSalary)} = ${usd(MAYA_401K_EMPLOYEE)}, within the ${usd(PLAN_401K.limit2026)} limit`,
    status: 'optimal',
    lastChecked: 'Dec 15',
  },
  {
    id: 'chk-ben-4',
    pillar: 'benefits',
    title: 'Dependent Care FSA (next enrollment)',
    summary: `Limit is now ${usd(DEPENDENT_CARE.dcfsaLimit)}; a ${usd(DEPENDENT_CARE.dcfsaElection)} election is worth ≈${usd(DEPENDENT_CARE.dcfsaTotal)}/yr`,
    status: 'monitoring',
    linkedAlertId: 'alert-tax-credit',
    lastChecked: 'Dec 17',
  },
  // Tax
  {
    id: 'chk-tax-1',
    pillar: 'tax',
    title: 'Child & dependent care credit',
    summary: `${usd(DEPENDENT_CARE.careSpend)} eligible; ${usd(DEPENDENT_CARE.credit2026)} credit not yet tagged`,
    status: 'action',
    linkedAlertId: 'alert-tax-credit',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-tax-2',
    pillar: 'tax',
    title: 'Withholding safe harbor',
    summary: `Withholding projects to ${SAFE_HARBOR.projectedPct}% of 2025 tax, but above $150k AGI the safe harbor is ${SAFE_HARBOR.requiredPct}%. Top up ≈${usd(SAFE_HARBOR.shortfall)}: extra withholding on the last 2026 paycheck, or a Q4 estimate by ${SAFE_HARBOR.q4Due}.`,
    status: 'action',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-tax-3',
    pillar: 'tax',
    title: 'Year-end loss harvest',
    summary: `VXUS lot #${TLH.lot.split('-')[1]}: -${usd(TLH.loss)}, sell by ${TLH.sellBy}`,
    status: 'action',
    linkedAlertId: 'alert-tlh-vxus',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-tax-4',
    pillar: 'tax',
    title: 'Colorado 529 deduction',
    summary: `${usd(CO_529.contribution)} to CollegeInvest → ${usd(CO_529.saving)} Colorado tax saved`,
    status: 'optimal',
    lastChecked: 'Dec 1',
  },
  // Portfolio
  {
    id: 'chk-prt-1',
    pillar: 'portfolio',
    title: 'Concentration inside funds',
    summary: `NVDA ${PRT04.nvdaNow} and tech ${pct1(EXPOSURE_NOW.techPct)} exceed policy`,
    status: 'action',
    linkedAlertId: 'alert-etf-concentration',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-prt-2',
    pillar: 'portfolio',
    title: 'Wash-sale scan',
    summary: '6 accounts + pending proposals checked; pause VXUS reinvestment in 2 accounts',
    status: 'action',
    linkedAlertId: 'alert-tlh-vxus',
    lastChecked: 'Dec 17',
  },
  {
    id: 'chk-prt-3',
    pillar: 'portfolio',
    title: 'Emergency cash yield',
    summary: `${usd(HOUSEHOLD.liquidCash)} reserve in a Treasury money market fund (4.35% at snapshot)`,
    status: 'optimal',
    lastChecked: 'Dec 12',
  },
  {
    id: 'chk-prt-4',
    pillar: 'portfolio',
    title: 'Asset location',
    summary: "Bonds (BND) held in Devon's traditional IRA",
    status: 'monitoring',
    lastChecked: 'Dec 8',
  },
];

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 'jrn-002',
    timestamp: '2026-12-12 09:15',
    ref: 'entry 002',
    category: 'portfolio',
    title: 'Moved idle checking to a Treasury money market fund',
    decision: 'Recorded',
    estimatedImpact: `+${usd(CASH_SWEEP.gain)}/yr interest`,
    actor: 'Maya Patel',
    rationale: `Moved ${usd(CASH_SWEEP.principal)} from a 0.20% checking account to a 4.35% Treasury money market fund.`,
  },
  {
    id: 'jrn-001',
    timestamp: '2026-12-01 14:22',
    ref: 'entry 001',
    category: 'tax',
    title: 'Logged 2026 Colorado 529 deduction',
    decision: 'Recorded',
    estimatedImpact: `-${usd(CO_529.saving)} Colorado tax`,
    actor: 'Devon Patel',
    rationale: `Tagged ${usd(CO_529.contribution)} of CollegeInvest transfers for the 2026 CPA packet.`,
    professionalFlag: 'CPA',
  },
];
