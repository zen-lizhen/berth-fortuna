/**
 * Single source of truth for every figure in the Groundwork demo.
 *
 * All household data is fictional. Alerts, KPIs, goals, charts, the brief and
 * the journal read their numbers from here; nothing else hard-codes a figure.
 * The expected values are pinned in model.test.ts.
 */

// ---------------------------------------------------------------------------
// Links and snapshot
// ---------------------------------------------------------------------------

export const REPO_URL = 'https://github.com/zen-lizhen/groundwork-demo';
declare const __SOURCE_REF__: string | undefined;
/** Commit the build came from (see vite.config.ts), so source links never break. */
export const SOURCE_REF = typeof __SOURCE_REF__ === 'string' ? __SOURCE_REF__ : 'main';
export const sourceUrl = (path: string, kind: 'blob' | 'tree' = 'blob') =>
  `${REPO_URL}/${kind}/${SOURCE_REF}/${path}`;
export const LICENSE_URL = sourceUrl('LICENSE');

export const SNAPSHOT = {
  date: 'Dec 17, 2026',
  label: 'Demo snapshot · Dec 17, 2026',
};

// ---------------------------------------------------------------------------
// Formatting (one formatter per kind of figure, so every view matches)
// ---------------------------------------------------------------------------

export const usd = (n: number): string => {
  const abs = Math.round(Math.abs(n)).toLocaleString('en-US');
  return n < 0 ? `-$${abs}` : `$${abs}`;
};
export const usdSigned = (n: number): string => (n > 0 ? `+${usd(n)}` : usd(n));
export const usdK = (n: number): string => `$${(n / 1000).toFixed(1)}k`;
export const pct1 = (n: number): string => `${n.toFixed(1)}%`;
export const roundTo100 = (n: number): number => Math.round(n / 100) * 100;

// ---------------------------------------------------------------------------
// Household (fictional)
// ---------------------------------------------------------------------------

export const HOUSEHOLD = {
  names: 'Maya & Devon Patel',
  filingStatus: 'Married filing jointly',
  location: 'Denver, Colorado',
  taxYear: 2026,
  dependents: 2,
  mayaSalary: 188_000,
  devonSalary: 142_000,
  federalMarginalRate: 0.24,
  coloradoRate: 0.044,
  ficaRate: 0.0765, // Devon's wages are below the Social Security wage base
  ltcgRate: 0.15,
  niitRate: 0.038, // household MAGI is above the $250k joint threshold
  monthlyEssentialSpend: 12_000,
  liquidCash: 54_000,
  targetCashMonths: 6,
  monthlyCashSaving: 1_500,
  ledgerVersion: 'mifo v0.9.4 (local-first)',
  rulesVersion: 'US tax rules 2026.12',
};

export const COMBINED_INCOME = HOUSEHOLD.mayaSalary + HOUSEHOLD.devonSalary;
export const MARGINAL_INCOME_TAX = HOUSEHOLD.federalMarginalRate + HOUSEHOLD.coloradoRate; // 28.4%
export const STACKED_LTCG_RATE =
  HOUSEHOLD.ltcgRate + HOUSEHOLD.niitRate + HOUSEHOLD.coloradoRate; // 23.2%

export const CASH_MONTHS_NOW = HOUSEHOLD.liquidCash / HOUSEHOLD.monthlyEssentialSpend; // 4.5
export const CASH_TARGET = HOUSEHOLD.targetCashMonths * HOUSEHOLD.monthlyEssentialSpend; // 72,000

// ---------------------------------------------------------------------------
// BEN-01 · 401(k) match
// ---------------------------------------------------------------------------

export const PLAN_401K = {
  devonCurrentPct: 3.5,
  matchCapPct: 6.0,
  recommendedPct: 6.0,
  maxPct: 17.25,
  limit2026: 24_500,
  payPeriods: 26,
  realReturn: 0.07,
  projectionYears: 10,
  mayaPct: 13.0,
  mayaMatchPct: 4.0,
};

export const MAYA_401K_EMPLOYEE = Math.round((HOUSEHOLD.mayaSalary * PLAN_401K.mayaPct) / 100); // 24,440
export const MAYA_401K_MATCH = Math.round((HOUSEHOLD.mayaSalary * PLAN_401K.mayaMatchPct) / 100); // 7,520

export function simulateDevon401k(ratePct: number) {
  const salary = HOUSEHOLD.devonSalary;
  const { devonCurrentPct, matchCapPct, limit2026, payPeriods, realReturn, projectionYears } =
    PLAN_401K;

  const currentEmp = Math.min(limit2026, (salary * devonCurrentPct) / 100);
  const simEmp = Math.min(limit2026, (salary * ratePct) / 100);
  const deltaEmp = Math.max(0, simEmp - currentEmp);

  const currentMatch = (salary * Math.min(devonCurrentPct, matchCapPct)) / 100;
  const simMatch = (salary * Math.min(ratePct, matchCapPct)) / 100;
  const deltaMatch = Math.max(0, simMatch - currentMatch);

  const annualTaxDeferred = deltaEmp * MARGINAL_INCOME_TAX;
  const annualTakeHomeReduction = deltaEmp - annualTaxDeferred;
  const perPaycheckTakeHomeChange = -(annualTakeHomeReduction / payPeriods);
  const monthlyTakeHomeChange = -(annualTakeHomeReduction / 12);

  const totalAnnualAdded = deltaEmp + deltaMatch;
  const fvFactor = (Math.pow(1 + realReturn, projectionYears) - 1) / realReturn;
  const tenYearDelta = totalAnnualAdded * fvFactor;

  const baseAnnualCashSaved = HOUSEHOLD.monthlyCashSaving * 12;
  const adjustedAnnualCashSaved = Math.max(0, baseAnnualCashSaved - annualTakeHomeReduction);
  const reserve12MoBase = HOUSEHOLD.liquidCash + baseAnnualCashSaved;
  const reserve12MoSim = HOUSEHOLD.liquidCash + adjustedAnnualCashSaved;

  return {
    ratePct,
    currentEmp,
    simEmp,
    deltaEmp,
    currentMatch,
    simMatch,
    deltaMatch,
    missedMatchRemaining: Math.max(0, (salary * matchCapPct) / 100 - simMatch),
    annualTaxDeferred,
    annualTakeHomeReduction,
    perPaycheckTakeHomeChange,
    monthlyTakeHomeChange,
    totalAnnualAdded,
    tenYearDelta,
    reserve12MoBase,
    reserve12MoSim,
    reserve12MoMonths: reserve12MoSim / HOUSEHOLD.monthlyEssentialSpend,
    reserve12MoBaseMonths: reserve12MoBase / HOUSEHOLD.monthlyEssentialSpend,
    matchPerPaycheckNow: currentMatch / payPeriods,
    matchPerPaycheckSim: simMatch / payPeriods,
    leverage: annualTakeHomeReduction > 0 ? totalAnnualAdded / annualTakeHomeReduction : 0,
  };
}

/** Household retirement contributions (both spouses, employee + match) at Devon's rate. */
export const householdRetirement = (devonRatePct: number) => {
  const s = simulateDevon401k(devonRatePct);
  return MAYA_401K_EMPLOYEE + MAYA_401K_MATCH + s.simEmp + s.simMatch;
};
export const RETIREMENT_NOW = householdRetirement(PLAN_401K.devonCurrentPct); // 41,900

/** Strings shared by the BEN-01 alert, KPI, brief and journal. */
export const ben01Figures = (ratePct: number) => {
  const s = simulateDevon401k(ratePct);
  return {
    match: `${usdSigned(s.deltaMatch)}/yr employer match`,
    deferred: `${usd(s.annualTaxDeferred)}/yr tax deferred`,
    headline: `${usdSigned(s.deltaMatch)}/yr employer match`,
  };
};

// ---------------------------------------------------------------------------
// TAX-02 · Child & dependent care credit and Dependent Care FSA
// ---------------------------------------------------------------------------

const careSpend = 7_400;
const creditExpenseCap = 6_000; // two or more qualifying children
const creditRate = 0.2; // floor rate at this household's AGI
const dcfsaLimit = 7_500; // from plan years starting after Dec 31, 2025 (2025 reconciliation law)
const dcfsaElection = Math.min(dcfsaLimit, careSpend);
const dcfsaIncomeTax = Math.round(dcfsaElection * MARGINAL_INCOME_TAX);
const dcfsaFica = Math.round(dcfsaElection * HOUSEHOLD.ficaRate);
const creditLeftAfterDcfsa =
  Math.max(0, Math.min(careSpend - dcfsaElection, creditExpenseCap - dcfsaElection)) * creditRate;

export const DEPENDENT_CARE = {
  provider: 'Oakridge Youth Care',
  payments: 11,
  careSpend,
  creditExpenseCap,
  creditRate,
  credit2026: Math.round(Math.min(careSpend, creditExpenseCap) * creditRate), // 1,200
  oldDcfsaLimit: 5_000,
  dcfsaLimit,
  dcfsaElection, // 7,400
  dcfsaIncomeTax, // 2,102
  dcfsaFica, // 566
  creditLeftAfterDcfsa, // 0
  dcfsaTotal: dcfsaIncomeTax + dcfsaFica + creditLeftAfterDcfsa, // 2,668
};
export const DCFSA_GAIN_OVER_CREDIT = DEPENDENT_CARE.dcfsaTotal - DEPENDENT_CARE.credit2026; // 1,468

export const TAX02 = {
  headline: `${usdSigned(DEPENDENT_CARE.credit2026)} on the 2026 return`,
  kpi: usdSigned(DEPENDENT_CARE.credit2026),
  nextYear: `≈${usd(DEPENDENT_CARE.dcfsaTotal)}/yr with a ${usd(DEPENDENT_CARE.dcfsaElection)} DCFSA`,
};

// ---------------------------------------------------------------------------
// Safe-harbor withholding (checklist item, no alert)
// ---------------------------------------------------------------------------

const priorYearTax = 54_000; // 2025 total federal tax (fictional)
export const SAFE_HARBOR = {
  priorYearTax,
  requiredPct: 110, // prior-year AGI above $150,000
  required: Math.round(priorYearTax * 1.1), // 59,400
  projectedWithholding: Math.round(priorYearTax * 1.04), // 56,160
  projectedPct: 104,
  shortfall: Math.round(priorYearTax * 1.1) - Math.round(priorYearTax * 1.04), // 3,240
  q4Due: 'Jan 15, 2027',
};

// ---------------------------------------------------------------------------
// PRT-03 · Tax-loss harvest
// ---------------------------------------------------------------------------

const tlhShares = 655;
const tlhBasis = 64.8;
const tlhPrice = 57.4;
const tlhLoss = Math.round(tlhShares * (tlhBasis - tlhPrice)); // 4,847
const ordinaryOffset = Math.min(3_000, tlhLoss);

export const TLH = {
  lot: 'TLH-4418',
  shares: tlhShares,
  basisPerShare: tlhBasis,
  pricePerShare: tlhPrice,
  loss: tlhLoss,
  proceeds: Math.round(tlhShares * tlhPrice), // 37,597
  ordinaryOffset,
  benefit2026: Math.round(ordinaryOffset * MARGINAL_INCOME_TAX), // 852
  carryforward: tlhLoss - ordinaryOffset, // 1,847
  benefitIfNettedAgainstGains: Math.round(tlhLoss * STACKED_LTCG_RATE), // 1,125
  exDividendDate: 'Dec 28, 2026',
  sellBy: 'Dec 31, 2026',
  noRebuyThrough: 'Jan 16, 2027',
};

export const PRT03 = {
  headline: `${usd(TLH.benefit2026)} tax saved in 2026 + ${usd(TLH.carryforward)} carryforward`,
  kpi: `${usd(TLH.benefit2026)} + ${usd(TLH.carryforward)} carryforward`,
};

// ---------------------------------------------------------------------------
// PRT-04 · ETF look-through concentration
// ---------------------------------------------------------------------------

export type Ticker = 'VTI' | 'QQQ' | 'VXUS' | 'IXUS' | 'VGT' | 'NVDA' | 'AAPL' | 'BND';
export type Issuer = 'NVDA' | 'AAPL' | 'MSFT' | 'AVGO' | 'AMZN' | 'META';

export const ISSUERS: { ticker: Issuer; company: string }[] = [
  { ticker: 'NVDA', company: 'NVIDIA' },
  { ticker: 'AAPL', company: 'Apple' },
  { ticker: 'MSFT', company: 'Microsoft' },
  { ticker: 'AVGO', company: 'Broadcom' },
  { ticker: 'AMZN', company: 'Amazon' },
  { ticker: 'META', company: 'Meta' },
];

/** Share of each holding that is a given company (illustrative constituent weights). */
export const CONSTITUENT_WEIGHTS: Partial<Record<Ticker, Partial<Record<Issuer, number>>>> = {
  VTI: { NVDA: 0.06, AAPL: 0.063, MSFT: 0.058, AVGO: 0.024, AMZN: 0.039, META: 0.029 },
  QQQ: { NVDA: 0.086, AAPL: 0.086, MSFT: 0.082, AVGO: 0.05, AMZN: 0.055, META: 0.045 },
  VGT: { NVDA: 0.15, AAPL: 0.157, MSFT: 0.143, AVGO: 0.086 },
  NVDA: { NVDA: 1 },
  AAPL: { AAPL: 1 },
};

/** Share of each holding in the information technology sector (illustrative). */
export const TECH_SHARE: Record<Ticker, number> = {
  VTI: 0.3,
  QQQ: 0.45,
  VGT: 1,
  VXUS: 0.12,
  IXUS: 0.12,
  NVDA: 1,
  AAPL: 1,
  BND: 0,
};

export interface Holding {
  ticker: Ticker;
  name: string;
  account: string;
  value: number;
  color: string;
}

export const HOLDINGS_NOW: Holding[] = [
  { ticker: 'VTI', name: 'Vanguard Total Stock Market ETF', account: 'Joint taxable + 401(k)', value: 180_500, color: '#0f766e' },
  { ticker: 'QQQ', name: 'Invesco QQQ (Nasdaq-100)', account: 'Joint taxable', value: 104_500, color: '#2563eb' },
  { ticker: 'VXUS', name: 'Vanguard Total International Stock ETF', account: "Joint taxable + Devon's traditional IRA", value: 76_000, color: '#64748b' },
  { ticker: 'VGT', name: 'Vanguard Information Technology ETF', account: "Maya's Roth IRA", value: 66_500, color: '#4f46e5' },
  { ticker: 'NVDA', name: 'NVIDIA (legacy RSU lot)', account: 'Joint taxable', value: 23_750, color: '#d97706' },
  { ticker: 'AAPL', name: 'Apple (legacy ESPP lot)', account: 'Joint taxable', value: 14_250, color: '#ea580c' },
  { ticker: 'BND', name: 'Vanguard Total Bond Market ETF', account: "Devon's traditional IRA", value: 9_500, color: '#94a3b8' },
];

export const PORTFOLIO_TOTAL = HOLDINGS_NOW.reduce((s, h) => s + h.value, 0); // 475,000

type Positions = Partial<Record<Ticker, number>>;
const toPositions = (hs: Holding[]): Positions =>
  hs.reduce<Positions>((p, h) => ({ ...p, [h.ticker]: (p[h.ticker] ?? 0) + h.value }), {});
const adjust = (p: Positions, changes: Positions): Positions => {
  const out: Positions = { ...p };
  (Object.keys(changes) as Ticker[]).forEach((t) => {
    out[t] = (out[t] ?? 0) + (changes[t] ?? 0);
  });
  return out;
};

export const REBALANCE = {
  phase1: {
    account: "Maya's Roth IRA",
    sellVgt: 66_500,
    buyVti: 26_500,
    buyIxus: 40_000,
  },
  phase2: {
    account: 'Joint taxable',
    nvdaLot: { value: 23_750, basis: 9_500 },
    aaplLot: { value: 14_250, basis: 8_550 },
    buyVti: 38_000,
  },
};

const POS_NOW = toPositions(HOLDINGS_NOW);
const POS_PHASE1 = adjust(POS_NOW, {
  VGT: -REBALANCE.phase1.sellVgt,
  VTI: REBALANCE.phase1.buyVti,
  IXUS: REBALANCE.phase1.buyIxus,
});
const POS_PHASE2 = adjust(POS_PHASE1, {
  NVDA: -REBALANCE.phase2.nvdaLot.value,
  AAPL: -REBALANCE.phase2.aaplLot.value,
  VTI: REBALANCE.phase2.buyVti,
});

export interface Exposure {
  issuers: Record<Issuer, { pct: number; dollars: number; parts: Partial<Record<Ticker, number>> }>;
  top3Pct: number;
  techPct: number;
  techDollars: number;
  techShock30: number;
  total: number;
}

export function lookThrough(pos: Positions): Exposure {
  const total = (Object.values(pos) as number[]).reduce((s, v) => s + v, 0);
  const issuers = {} as Exposure['issuers'];
  ISSUERS.forEach(({ ticker }) => {
    const parts: Partial<Record<Ticker, number>> = {};
    let dollars = 0;
    (Object.keys(pos) as Ticker[]).forEach((holding) => {
      const w = CONSTITUENT_WEIGHTS[holding]?.[ticker] ?? 0;
      const d = (pos[holding] ?? 0) * w;
      if (d > 0) parts[holding] = (d / total) * 100;
      dollars += d;
    });
    issuers[ticker] = { pct: (dollars / total) * 100, dollars, parts };
  });
  const techDollars = (Object.keys(pos) as Ticker[]).reduce(
    (s, t) => s + (pos[t] ?? 0) * TECH_SHARE[t],
    0
  );
  const top3Pct = issuers.NVDA.pct + issuers.AAPL.pct + issuers.MSFT.pct;
  return {
    issuers,
    top3Pct,
    techPct: (techDollars / total) * 100,
    techDollars,
    techShock30: techDollars * 0.3,
    total,
  };
}

export const EXPOSURE_NOW = lookThrough(POS_NOW);
export const EXPOSURE_PHASE1 = lookThrough(POS_PHASE1);
export const EXPOSURE_PHASE2 = lookThrough(POS_PHASE2);

export const POLICY = {
  singleIssuerCapPct: 6.0,
  techTargetPct: 28.0,
  techBandPts: 5.0,
};

const phase2Gain =
  REBALANCE.phase2.nvdaLot.value -
  REBALANCE.phase2.nvdaLot.basis +
  (REBALANCE.phase2.aaplLot.value - REBALANCE.phase2.aaplLot.basis); // 19,950

export const PHASE2_TAX = {
  gain: phase2Gain,
  rate: STACKED_LTCG_RATE,
  tax: Math.round(phase2Gain * STACKED_LTCG_RATE), // 4,628
};

export const PRT04 = {
  headline: `NVDA ${pct1(EXPOSURE_NOW.issuers.NVDA.pct)} → ${pct1(
    EXPOSURE_PHASE2.issuers.NVDA.pct
  )} after both phases`,
  nvdaNow: pct1(EXPOSURE_NOW.issuers.NVDA.pct),
  nvdaPhase1: pct1(EXPOSURE_PHASE1.issuers.NVDA.pct),
  nvdaPhase2: pct1(EXPOSURE_PHASE2.issuers.NVDA.pct),
};

// ---------------------------------------------------------------------------
// Earlier journal entries (fictional)
// ---------------------------------------------------------------------------

export const CASH_SWEEP = {
  principal: 42_000,
  oldApy: 0.002,
  newApy: 0.0435,
  gain: Math.round(42_000 * (0.0435 - 0.002)), // 1,743
};

export const CO_529 = {
  contribution: 4_800,
  saving: Math.round(4_800 * HOUSEHOLD.coloradoRate), // 211
};
