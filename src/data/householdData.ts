import {
  AgentAlert,
  ChecklistItem,
  EtfHolding,
  HouseholdGoal,
  JournalEntry,
  LookthroughIssuer,
} from '../types';

export const HOUSEHOLD_PROFILE = {
  names: 'Maya & Devon Patel',
  filingStatus: 'Married Filing Jointly (MFJ)',
  location: 'Denver, CO',
  taxYear: 2026,
  dependents: 2,
  combinedIncome: 330000,
  mayaSalary: 188000,
  devonSalary: 142000,
  federalMarginalRate: 0.24,
  stateMarginalRate: 0.044,
  combinedMarginalRate: 0.284,
  effectiveFederalRate: 0.181,
  monthlyEssentialSpend: 12000,
  liquidCashReserve: 54000,
  liquidCashMonths: 4.5,
  targetCashMonths: 6.0,
  monthlyCashSavingsRate: 1500,
  totalPortfolioValue: 475000,
  ledgerVersion: 'mifo v0.9.4 (local-first)',
  rulesVersion: 'US-Tax-Rules 2026.12',
  lastSync: 'Dec 17, 2026 · 08:42 AM MT',
};

export const DEVON_401K_PARAMS = {
  salary: 142000,
  payPeriods: 26,
  currentRatePct: 3.5,
  matchCapPct: 6.0,
  irs2026Limit: 24500,
  combinedTaxShield: 0.284,
  expectedRealReturn: 0.07,
  projectionYears: 10,
};

export function simulateDevon401k(ratePct: number) {
  const {
    salary,
    payPeriods,
    currentRatePct,
    matchCapPct,
    irs2026Limit,
    combinedTaxShield,
    expectedRealReturn,
    projectionYears,
  } = DEVON_401K_PARAMS;

  const currentEmp = Math.min(irs2026Limit, (salary * currentRatePct) / 100);
  const simEmp = Math.min(irs2026Limit, (salary * ratePct) / 100);
  const deltaEmp = Math.max(0, simEmp - currentEmp);

  const currentMatch = (salary * Math.min(currentRatePct, matchCapPct)) / 100;
  const simMatch = (salary * Math.min(ratePct, matchCapPct)) / 100;
  const deltaMatch = Math.max(0, simMatch - currentMatch);

  const annualTaxSavings = deltaEmp * combinedTaxShield;
  const annualTakeHomeReduction = deltaEmp - annualTaxSavings;
  const biweeklyTakeHomeChange = -(annualTakeHomeReduction / payPeriods);
  const monthlyTakeHomeChange = -(annualTakeHomeReduction / 12);

  const totalAnnualAddedRetirement = deltaEmp + deltaMatch;
  const fvFactor = (Math.pow(1 + expectedRealReturn, projectionYears) - 1) / expectedRealReturn;
  const tenYearReserveDelta = totalAnnualAddedRetirement * fvFactor;

  // 12-month emergency fund projection
  const baseAnnualCashSaved = HOUSEHOLD_PROFILE.monthlyCashSavingsRate * 12;
  const adjustedAnnualCashSaved = Math.max(0, baseAnnualCashSaved - annualTakeHomeReduction);
  const reserve12MoBase = HOUSEHOLD_PROFILE.liquidCashReserve + baseAnnualCashSaved;
  const reserve12MoSim = HOUSEHOLD_PROFILE.liquidCashReserve + adjustedAnnualCashSaved;
  const reserve12MoMonths = reserve12MoSim / HOUSEHOLD_PROFILE.monthlyEssentialSpend;

  const immediateLeverage =
    annualTakeHomeReduction > 0 ? totalAnnualAddedRetirement / annualTakeHomeReduction : 0;

  return {
    ratePct,
    currentEmp,
    simEmp,
    deltaEmp,
    currentMatch,
    simMatch,
    deltaMatch,
    missedMatchRemaining: Math.max(0, (salary * matchCapPct) / 100 - simMatch),
    annualTaxSavings,
    annualTakeHomeReduction,
    biweeklyTakeHomeChange,
    monthlyTakeHomeChange,
    totalAnnualAddedRetirement,
    tenYearReserveDelta,
    reserve12MoBase,
    reserve12MoSim,
    reserve12MoMonths,
    immediateLeverage,
  };
}

export const INITIAL_ALERTS: AgentAlert[] = [
  {
    id: 'alert-401k-match',
    code: 'BEN-01',
    category: 'benefits',
    severity: 'high',
    title: '401(k) Employer Match Shortfall',
    subtitle:
      'Devon is contributing 3.5% under a 6.0% per-paycheck match plan with no year-end true-up—leaving $3,550/yr of free compensation unclaimed.',
    headlineValue: '+$3,550 / yr match',
    annualValueDollars: 4558,
    ruleTag: 'Plan SPD §4.2 · IRS §402(g) 2026',
    ledgerRef: 'mifo:payroll/devon-2026-pp24',
    evidence: [
      {
        label: 'Devon Current Election',
        value: '3.5% ($4,970 / yr)',
        source: 'Paystub import #PP24',
      },
      {
        label: 'Employer Match Formula',
        value: '100% up to 6.0% ($8,520 cap)',
        source: 'Acme Cloud SPD (2026)',
      },
      {
        label: 'True-Up Provision',
        value: 'None (per-paycheck match)',
        source: 'Plan Ruleset verified',
      },
      {
        label: 'Marginal Tax Shield',
        value: '28.4% (24% Fed + 4.4% CO)',
        source: 'US-Tax-Rules 2026.12',
      },
    ],
    impacts: [
      {
        dimension: 'Take-Home Pay',
        value: '-$98 / paycheck',
        tone: 'caution',
        detail: 'After 28.4% pre-tax shield (-$212/mo net)',
      },
      {
        dimension: 'Tax Liability',
        value: '-$1,008 / yr',
        tone: 'positive',
        detail: 'Immediate federal + state income tax reduction',
      },
      {
        dimension: 'Risk Profile',
        value: 'Zero market risk',
        tone: 'positive',
        detail: '100% instant employer match (2.79x net-pay leverage)',
      },
      {
        dimension: 'Future Reserves',
        value: '+$98,100 (10 yr)',
        tone: 'positive',
        detail: '7% real compounding; cash reserve still reaches 5.8 mo',
      },
    ],
    actionTitle: "Increase Devon's 401(k) deferral from 3.5% to 6.0% in HR payroll portal",
    actionSteps: [
      'Log into Acme Cloud HR / Fidelity NetBenefits (PreAdvisor holds no credentials).',
      'Update pre-tax 401(k) deferral election from 3.5% to 6.0% effective next pay cycle.',
      'Confirm employer match line rises from $191.15 to $327.69 on the following paystub import.',
    ],
    professionalRole: 'CFP',
    professionalNote:
      'Confirm whether pre-tax vs. Roth 401(k) split is optimal at the 24% federal bracket and verify emergency cash reserve target pacing (5.8 vs 6.0 months at 12-month horizon).',
    professionalQuestions: [
      'At 24% federal + 4.4% state marginal rate, should the incremental 2.5% stay 100% pre-tax or split with Roth 401(k)?',
      'Does delaying the 6-month cash reserve target by ~6 weeks align with household job-stability assumptions?',
    ],
    widgetType: 'match-sim',
  },
  {
    id: 'alert-tax-credit',
    code: 'TAX-02',
    category: 'tax',
    severity: 'high',
    title: 'Missed Child & Dependent Care Credit (Form 2441)',
    subtitle:
      '$7,400 in eligible after-school & day-camp payments detected in ledger with no DCFSA elected—$1,200 federal credit currently missing from 2026 tax estimate.',
    headlineValue: '+$1,200 credit',
    annualValueDollars: 1200,
    ruleTag: 'IRC §21 · Form 2441 (2026)',
    ledgerRef: 'mifo:expenses/childcare-2026',
    evidence: [
      {
        label: 'Ledger-Detected Payments',
        value: '$7,400 (11 ACH entries)',
        source: 'Oakridge Youth Care',
      },
      {
        label: 'Qualifying Dependents',
        value: '2 children under age 13',
        source: 'Household profile',
      },
      {
        label: '2026 DCFSA Election',
        value: '$0 (not elected)',
        source: 'Maya & Devon paystubs',
      },
      {
        label: 'Eligible Credit Rate',
        value: '20% × $6,000 cap = $1,200',
        source: 'IRC §21 AGI > $43k floor',
      },
    ],
    impacts: [
      {
        dimension: 'Take-Home Pay',
        value: '+$1,200 refund',
        tone: 'positive',
        detail: 'Dollar-for-dollar reduction in 2026 federal tax due',
      },
      {
        dimension: 'Tax Liability',
        value: '-$1,200 federal',
        tone: 'positive',
        detail: 'No upper AGI phase-out cliff on base 20% credit',
      },
      {
        dimension: 'Risk Profile',
        value: 'Low audit risk',
        tone: 'neutral',
        detail: 'Requires provider EIN & itemized annual receipt',
      },
      {
        dimension: 'Future Reserves',
        value: '+$1,420 / yr (2027)',
        tone: 'positive',
        detail: 'Electing $5,000 DCFSA next year saves $220 more/yr',
      },
    ],
    actionTitle: 'Tag 11 Oakridge Youth Care entries for Form 2441 & schedule 2027 DCFSA election',
    actionSteps: [
      'Approve ledger classification tag #form-2441 on the 11 Oakridge Youth Care transactions ($7,400).',
      'Download annual tax statement with EIN (84-3910482) from Oakridge portal into CPA packet.',
      'Set open-enrollment reminder to elect $5,000 Dependent Care FSA for plan year 2027.',
    ],
    professionalRole: 'CPA',
    professionalNote:
      'Verify summer day-camp receipts exclude overnight stays and confirm whether any statutory updates to IRC §21 / DCFSA limits apply to 2026–2027 filings.',
    professionalQuestions: [
      'Can we confirm all $7,400 paid to Oakridge Youth Care (including June/July day camp) qualifies under Form 2441?',
      'For 2027 open enrollment, should we elect max Dependent Care FSA plus apply the remaining $1,000 of the $6,000 two-child cap to Form 2441?',
    ],
    widgetType: 'tax-credit-compare',
  },
  {
    id: 'alert-tlh-vxus',
    code: 'PRT-03',
    category: 'portfolio',
    severity: 'medium',
    title: 'Tax-Loss Harvest Candidate (Wash-Sale Cleared)',
    subtitle:
      'Taxable Lot #TLH-4418 (VXUS) sits at -$4,847 unrealized short-term loss. Zero wash-sale conflicts detected across all 6 household accounts.',
    headlineValue: '+$1,163 tax offset',
    annualValueDollars: 1163,
    ruleTag: 'IRC §1091 Wash-Sale · SpecID',
    ledgerRef: 'mifo:lots/taxable-vxus-4418',
    evidence: [
      {
        label: 'Harvestable Lot',
        value: '655 sh VXUS (basis $64.80 → $57.40)',
        source: 'Joint Taxable Lot #4418',
      },
      {
        label: 'Unrealized Loss',
        value: '-$4,847 (Short-Term)',
        source: 'Mark-to-market Dec 17',
      },
      {
        label: 'Cross-Account Wash Scan',
        value: '0 conflicts (6 accounts, 30d)',
        source: 'IRAs + 401(k)s + Taxable',
      },
      {
        label: 'DRIP Guard Warning',
        value: 'VXUS DRIP ON · Ex-date in 11d',
        source: 'Dividend schedule check',
      },
    ],
    impacts: [
      {
        dimension: 'Take-Home Pay',
        value: '$0 cash needed',
        tone: 'neutral',
        detail: 'Self-funded swap within Joint Taxable brokerage',
      },
      {
        dimension: 'Tax Liability',
        value: '-$1,163 (2026)',
        tone: 'positive',
        detail: 'Offsets ST gains + $3k ordinary income ($1,847 carryforward)',
      },
      {
        dimension: 'Risk Profile',
        value: '0.99 correlation',
        tone: 'positive',
        detail: 'VXUS (FTSE) → IXUS (MSCI) preserves international equity beta',
      },
      {
        dimension: 'Future Reserves',
        value: '+$1,163 reinvested',
        tone: 'positive',
        detail: 'Tax alpha compounds; note lower cost basis on replacement lot',
      },
    ],
    actionTitle: 'Pause VXUS DRIP, sell Lot #4418 (SpecID), and replace with IXUS',
    actionSteps: [
      'Disable automatic dividend reinvestment (DRIP) on VXUS in Joint Taxable before ex-dividend date.',
      'Place SpecID sell order for Lot #4418 (655 shares VXUS) and immediately buy ~$37,597 of IXUS.',
      'Keep 31-day wash-sale lock active across all spouse IRAs and taxable accounts until Jan 18, 2027.',
    ],
    professionalRole: 'CPA & CFP',
    professionalNote:
      'Confirm FTSE Global All Cap ex-US (VXUS) vs. MSCI ACWI ex-USA IMI (IXUS) satisfies substantially-identical threshold and verify Schedule D short-term offset sequencing.',
    professionalQuestions: [
      'Any realized Q4 short-term capital gains outside the imported brokerage statements that this -$4,847 loss should offset first?',
      'Confirm no automated purchases of Vanguard Total International index funds inside Devon’s 401(k) payroll schedule.',
    ],
    widgetType: 'tlh-swap',
  },
  {
    id: 'alert-etf-concentration',
    code: 'PRT-04',
    category: 'portfolio',
    severity: 'high',
    title: 'Hidden Concentration Inside ETFs (Look-Through)',
    subtitle:
      'Holding VTI, QQQ, and VGT alongside legacy RSUs quietly pushes NVDA to 11.3%, AAPL to 9.5%, and Tech sector exposure to 45.2% (policy cap: 28%).',
    headlineValue: '26.8% top-3 risk',
    annualValueDollars: 0,
    ruleTag: 'IPS Risk Guard · Constituent X-Ray',
    ledgerRef: 'mifo:holdings/lookthrough-2026Q4',
    evidence: [
      {
        label: 'Surface-Level Direct NVDA',
        value: '5.0% ($23,750)',
        source: 'Brokerage summary view',
      },
      {
        label: 'True Look-Through NVDA',
        value: '11.3% ($53,675) — 1.9× cap',
        source: 'Direct + VTI + QQQ + VGT',
      },
      {
        label: 'Top-3 Issuers Combined',
        value: '26.8% (NVDA, AAPL, MSFT)',
        source: 'ETF constituent weights',
      },
      {
        label: 'Info Tech Sector Weight',
        value: '45.2% vs 28.0% IPS target',
        source: 'Household IPS v1.2',
      },
    ],
    impacts: [
      {
        dimension: 'Take-Home Pay',
        value: '$0 cashflow impact',
        tone: 'neutral',
        detail: 'Rebalancing inside 401(k)/IRA first avoids cash outlay',
      },
      {
        dimension: 'Tax Liability',
        value: '$0 (IRA) / $340 LTCG',
        tone: 'neutral',
        detail: '$50k VGT trim inside tax-advantaged accounts is tax-free',
      },
      {
        dimension: 'Risk Profile',
        value: '-13.1% tech overlap',
        tone: 'positive',
        detail: 'Reduces Top-3 issuer concentration from 26.8% → 18.6%',
      },
      {
        dimension: 'Future Reserves',
        value: 'Lower drawdown tail',
        tone: 'positive',
        detail: 'Cuts estimated -30% tech shock drawdown by ~$21,400',
      },
    ],
    actionTitle: 'Trim $50k VGT inside IRA/401(k) into VTI + VXUS; stage legacy RSU trim',
    actionSteps: [
      'Reallocate $50,000 of VGT held in tax-advantaged accounts into $30,000 VTI + $20,000 VXUS ($0 tax event).',
      'Optional Phase 2: Review staged $12,000 LTCG trim of direct NVDA RSU lot (~$340 est. tax) to bring NVDA under 6% cap.',
      'Record updated IPS rebalancing tolerance bands (±5%) in household journal.',
    ],
    professionalRole: 'CFP',
    professionalNote:
      'Review whether household human-capital correlation (both spouses work in enterprise software/tech) warrants an even stricter Information Technology sector cap (e.g., 25%).',
    professionalQuestions: [
      'Given both Maya and Devon earn W-2 income in technology, should we lower the household Tech sector cap from 28% to 25%?',
      'Should we pair the legacy NVDA RSU trim with charitable donor-advised fund (DAF) gifting instead of realizing LTCG?',
    ],
    widgetType: 'etf-lookthrough',
  },
];

export const INITIAL_CHECKLIST: ChecklistItem[] = [
  // Benefits
  {
    id: 'chk-ben-1',
    pillar: 'benefits',
    title: '401(k) Employer Match Pacing',
    summary: 'Devon at 3.5% vs 6.0% match cap (no true-up) — $3,550/yr gap',
    status: 'action',
    linkedAlertId: 'alert-401k-match',
    lastChecked: 'Today, 08:42 AM',
  },
  {
    id: 'chk-ben-2',
    pillar: 'benefits',
    title: 'HSA Family Contribution Limit',
    summary: 'On pace for $8,750 family max (2026); payroll deduction verified',
    status: 'optimal',
    lastChecked: 'Dec 15, 2026',
  },
  {
    id: 'chk-ben-3',
    pillar: 'benefits',
    title: 'Maya 401(k) Annual Cap Guard',
    summary: '13.0% rate reaches $24,500 on PP26 without early match cutoff',
    status: 'optimal',
    lastChecked: 'Dec 15, 2026',
  },
  {
    id: 'chk-ben-4',
    pillar: 'benefits',
    title: 'Dependent Care FSA (2027 Open Enrollment)',
    summary: 'Queued for Nov 2027 election ($5,000 pre-tax vs Form 2441)',
    status: 'monitoring',
    linkedAlertId: 'alert-tax-credit',
    lastChecked: 'Today, 08:42 AM',
  },
  // Tax
  {
    id: 'chk-tax-1',
    pillar: 'tax',
    title: 'Child & Dependent Care Credit (Form 2441)',
    summary: '$7,400 eligible expenses found in ledger — $1,200 credit untagged',
    status: 'action',
    linkedAlertId: 'alert-tax-credit',
    lastChecked: 'Today, 08:42 AM',
  },
  {
    id: 'chk-tax-2',
    pillar: 'tax',
    title: 'Safe-Harbor W-4 Withholding Check',
    summary: 'YTD withholding at 104% of prior-year tax; zero underpayment penalty risk',
    status: 'optimal',
    lastChecked: 'Dec 10, 2026',
  },
  {
    id: 'chk-tax-3',
    pillar: 'tax',
    title: 'Year-End Capital Gains & Loss Offset',
    summary: 'Lot #4418 VXUS eligible for -$4,847 short-term harvest before Dec 31',
    status: 'action',
    linkedAlertId: 'alert-tlh-vxus',
    lastChecked: 'Today, 08:42 AM',
  },
  {
    id: 'chk-tax-4',
    pillar: 'tax',
    title: '529 Colorado State Tax Deduction',
    summary: '$4,800 contributed to CollegeInvest; CO 4.4% deduction ($211) logged',
    status: 'optimal',
    lastChecked: 'Dec 01, 2026',
  },
  // Portfolio
  {
    id: 'chk-prt-1',
    pillar: 'portfolio',
    title: 'ETF Look-Through Concentration',
    summary: 'NVDA 11.3% & Tech 45.2% exceed IPS limits across VTI/QQQ/VGT',
    status: 'action',
    linkedAlertId: 'alert-etf-concentration',
    lastChecked: 'Today, 08:42 AM',
  },
  {
    id: 'chk-prt-2',
    pillar: 'portfolio',
    title: 'Tax-Loss Harvesting & Wash-Sale Scan',
    summary: '6 accounts scanned; 1 actionable lot (VXUS → IXUS), DRIP alert active',
    status: 'action',
    linkedAlertId: 'alert-tlh-vxus',
    lastChecked: 'Today, 08:42 AM',
  },
  {
    id: 'chk-prt-3',
    pillar: 'portfolio',
    title: 'Cash Sweep & Treasury Yield',
    summary: '$54,000 emergency reserve earning 4.35% APY in Treasury MMF (CO state-exempt)',
    status: 'optimal',
    lastChecked: 'Dec 12, 2026',
  },
  {
    id: 'chk-prt-4',
    pillar: 'portfolio',
    title: 'Asset Location (Taxable vs IRA)',
    summary: 'Fixed income & high-yield REITs properly sheltered in Traditional IRA',
    status: 'monitoring',
    lastChecked: 'Dec 08, 2026',
  },
];

export const INITIAL_GOALS: HouseholdGoal[] = [
  {
    id: 'goal-retirement',
    title: 'Annual Retirement Contributions + Match',
    category: 'benefits',
    currentValue: 41440,
    targetValue: 48540,
    unit: 'currency',
    displayCurrent: '$41,440',
    displayTarget: '$48,540 / yr',
    linkedAlertId: 'alert-401k-match',
    note: 'Approving BEN-01 adds +$7,100/yr (employee + employer match)',
  },
  {
    id: 'goal-reserve',
    title: 'Emergency Cash Reserve Runway',
    category: 'benefits',
    currentValue: 4.5,
    targetValue: 6.0,
    unit: 'months',
    displayCurrent: '4.5 mo ($54k)',
    displayTarget: '6.0 mo ($72k)',
    note: 'Saving $1,500/mo into Treasury MMF (4.35% APY)',
  },
  {
    id: 'goal-tax',
    title: '2026 Identified Tax & Match Capture',
    category: 'tax',
    currentValue: 211,
    targetValue: 6921,
    unit: 'currency',
    displayCurrent: '$211 captured',
    displayTarget: '$6,921 available',
    note: 'Includes match, tax shield, Form 2441, and TLH',
  },
  {
    id: 'goal-concentration',
    title: 'Single-Issuer Look-Through Cap',
    category: 'portfolio',
    currentValue: 11.3,
    targetValue: 6.0,
    unit: 'percent-max',
    displayCurrent: '11.3% (NVDA)',
    displayTarget: '≤ 6.0% max',
    linkedAlertId: 'alert-etf-concentration',
    note: 'Exceeded via hidden overlap in VTI, QQQ, and VGT',
  },
];

export const INITIAL_JOURNAL: JournalEntry[] = [
  {
    id: 'jrn-001',
    timestamp: '2026-12-12 09:15 MT',
    commitHash: 'mifo:7c41e9',
    category: 'portfolio',
    title: 'Verified Idle Checking Sweep to Treasury MMF',
    decision: 'Verified',
    estimatedImpact: '+$1,690 / yr interest (state-tax exempt)',
    actor: 'Maya Patel',
    rationale: 'Moved $42,000 excess checking balance from 0.20% bank account to 4.35% Treasury MMF.',
  },
  {
    id: 'jrn-002',
    timestamp: '2026-12-01 14:22 MT',
    commitHash: 'mifo:5a19b2',
    category: 'tax',
    title: 'Logged 2026 Colorado 529 Contribution Deduction',
    decision: 'Verified',
    estimatedImpact: '-$211 CO state tax',
    actor: 'Devon Patel',
    rationale: 'Confirmed $4,800 CollegeInvest transfers tagged for 2026 CPA filing packet.',
    professionalFlag: 'CPA',
  },
];

export const SURFACE_HOLDINGS: EtfHolding[] = [
  {
    ticker: 'VTI',
    name: 'Vanguard Total Stock Market ETF',
    account: 'Joint Taxable + 401(k)',
    value: 180500,
    weightPct: 38.0,
    category: 'Broad US',
    color: '#0f766e',
  },
  {
    ticker: 'QQQ',
    name: 'Invesco Nasdaq-100 ETF',
    account: 'Joint Taxable',
    value: 104500,
    weightPct: 22.0,
    category: 'Growth / Tech',
    color: '#2563eb',
  },
  {
    ticker: 'VXUS',
    name: 'Vanguard Total International ETF',
    account: 'Joint Taxable + IRA',
    value: 76000,
    weightPct: 16.0,
    category: 'International',
    color: '#64748b',
  },
  {
    ticker: 'VGT',
    name: 'Vanguard Information Tech ETF',
    account: 'Roth IRA + 401(k)',
    value: 66500,
    weightPct: 14.0,
    category: 'Growth / Tech',
    color: '#4f46e5',
  },
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corp. (Legacy RSU)',
    account: 'Joint Taxable',
    value: 23750,
    weightPct: 5.0,
    category: 'Direct Equity',
    color: '#d97706',
  },
  {
    ticker: 'AAPL',
    name: 'Apple Inc. (Legacy ESPP)',
    account: 'Joint Taxable',
    value: 14250,
    weightPct: 3.0,
    category: 'Direct Equity',
    color: '#ea580c',
  },
  {
    ticker: 'BND',
    name: 'Vanguard Total Bond Market ETF',
    account: 'Traditional IRA',
    value: 9500,
    weightPct: 2.0,
    category: 'Fixed Income',
    color: '#94a3b8',
  },
];

export const LOOKTHROUGH_ISSUERS: LookthroughIssuer[] = [
  {
    ticker: 'NVDA',
    company: 'NVIDIA Corp.',
    sector: 'Information Technology',
    policyCapPct: 6.0,
    sources: { direct: 5.0, vti: 2.3, qqq: 1.9, vgt: 2.1 },
    rebalancedPct: 5.7,
  },
  {
    ticker: 'AAPL',
    company: 'Apple Inc.',
    sector: 'Information Technology',
    policyCapPct: 6.0,
    sources: { direct: 3.0, vti: 2.4, qqq: 1.9, vgt: 2.2 },
    rebalancedPct: 6.4,
  },
  {
    ticker: 'MSFT',
    company: 'Microsoft Corp.',
    sector: 'Information Technology',
    policyCapPct: 6.0,
    sources: { direct: 0.0, vti: 2.2, qqq: 1.8, vgt: 2.0 },
    rebalancedPct: 4.5,
  },
  {
    ticker: 'AVGO',
    company: 'Broadcom Inc.',
    sector: 'Information Technology',
    policyCapPct: 6.0,
    sources: { direct: 0.0, vti: 0.9, qqq: 1.1, vgt: 1.2 },
    rebalancedPct: 2.2,
  },
  {
    ticker: 'AMZN',
    company: 'Amazon.com Inc.',
    sector: 'Consumer Discretionary',
    policyCapPct: 6.0,
    sources: { direct: 0.0, vti: 1.5, qqq: 1.2, vgt: 0.0 },
    rebalancedPct: 2.9,
  },
  {
    ticker: 'META',
    company: 'Meta Platforms Inc.',
    sector: 'Communication Services',
    policyCapPct: 6.0,
    sources: { direct: 0.0, vti: 1.1, qqq: 1.0, vgt: 0.0 },
    rebalancedPct: 2.2,
  },
];
