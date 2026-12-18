/**
 * Every figure the film shows, computed from the tested household model.
 * The film script reads these strings; nothing in the film types a number by hand.
 * Expected values are pinned in film.test.ts (they match the film script doc).
 */
import {
  DEPENDENT_CARE,
  DCFSA_GAIN_OVER_CREDIT,
  EXPOSURE_NOW,
  EXPOSURE_PHASE1,
  EXPOSURE_PHASE2,
  PHASE2_TAX,
  PLAN_401K,
  POLICY,
  REBALANCE,
  SAFE_HARBOR,
  TLH,
  roundTo100,
  simulateDevon401k,
  usd,
} from '../lib/model';

const at6 = simulateDevon401k(PLAN_401K.recommendedPct);
const at10 = simulateDevon401k(10);
const now = simulateDevon401k(PLAN_401K.devonCurrentPct);

const pct = (n: number) => `${n.toFixed(1)}%`;
const wholePct = (n: number) => `${Math.round(n)}%`;

// NVIDIA price rise that would take its look-through share from the phase 1 level to the revisit trigger.
const REVISIT_PCT = 12;
const nvda = EXPOSURE_PHASE1.issuers.NVDA.dollars;
const total = EXPOSURE_PHASE1.total;
const riseToRevisit = (REVISIT_PCT / 100 * total - nvda) / (nvda * (1 - REVISIT_PCT / 100));

const shockAfterPhase1 = roundTo100(EXPOSURE_PHASE1.techShock30);
const shockAfterPhase2 = roundTo100(EXPOSURE_PHASE2.techShock30);

export const F = {
  // 401(k)
  devonNowPct: `${PLAN_401K.devonCurrentPct}%`,
  matchCapPct: wholePct(PLAN_401K.matchCapPct),
  matchLeftBehind: usd(at6.deltaMatch),
  costPerPaycheckAt6: usd(-at6.perPaycheckTakeHomeChange),
  costPerPaycheckAt10: usd(-at10.perPaycheckTakeHomeChange),
  cashMonthsBase: at6.reserve12MoBaseMonths.toFixed(1),
  cashMonthsAt6: at6.reserve12MoMonths.toFixed(1),
  cashMonthsAt10: at10.reserve12MoMonths.toFixed(1),
  matchPerPaycheckBefore: `$${now.matchPerPaycheckNow.toFixed(2)}`,
  matchPerPaycheckAfter: `$${at6.matchPerPaycheckSim.toFixed(2)}`,
  matchPerPaycheckAfterRounded: usd(at6.matchPerPaycheckSim),

  // Dependent care
  dcfsaOldLimit: usd(DEPENDENT_CARE.oldDcfsaLimit),
  dcfsaLimit: usd(DEPENDENT_CARE.dcfsaLimit),
  careSpend: usd(DEPENDENT_CARE.careSpend),
  carePayments: String(DEPENDENT_CARE.payments),
  creditCap: usd(DEPENDENT_CARE.creditExpenseCap),
  creditRate: wholePct(DEPENDENT_CARE.creditRate * 100),
  credit2026: usd(DEPENDENT_CARE.credit2026),
  fsaElection: usd(DEPENDENT_CARE.dcfsaElection),
  fsaIncomeTax: usd(DEPENDENT_CARE.dcfsaIncomeTax),
  fsaPayrollTax: usd(DEPENDENT_CARE.dcfsaFica),
  fsaTotal: usd(DEPENDENT_CARE.dcfsaTotal),
  fsaGainOverCredit: usd(DCFSA_GAIN_OVER_CREDIT),

  // Safe harbor
  priorYearTax: usd(SAFE_HARBOR.priorYearTax),
  safeHarborPct: `${SAFE_HARBOR.requiredPct}%`,
  safeHarborRequired: usd(SAFE_HARBOR.required),
  withholdingProjected: usd(SAFE_HARBOR.projectedWithholding),
  withholdingPct: `${SAFE_HARBOR.projectedPct}%`,
  withholdingGap: usd(SAFE_HARBOR.shortfall),

  // Harvest
  tlhShares: String(TLH.shares),
  tlhLot: TLH.lot,
  tlhLoss: usd(TLH.loss),
  tlhBenefit2026: usd(TLH.benefit2026),
  tlhCarryforward: usd(TLH.carryforward),

  // Rebalance and concentration
  sellVgt: usd(REBALANCE.phase1.sellVgt),
  buyVti: usd(REBALANCE.phase1.buyVti),
  buyIntl: usd(REBALANCE.phase1.buyIxus),
  capPct: wholePct(POLICY.singleIssuerCapPct),
  nvdaNow: pct(EXPOSURE_NOW.issuers.NVDA.pct),
  nvdaPhase1: pct(EXPOSURE_PHASE1.issuers.NVDA.pct),
  nvdaPhase2: pct(EXPOSURE_PHASE2.issuers.NVDA.pct),
  aaplPhase1: pct(EXPOSURE_PHASE1.issuers.AAPL.pct),
  techDropAfterPhase1: usd(-shockAfterPhase1).replace('-', '−'),
  techDropAfterPhase2: usd(-shockAfterPhase2).replace('-', '−'),
  techDropDifference: usd(Math.round((shockAfterPhase1 - shockAfterPhase2) / 1000) * 1000),
  phase2Gain: usd(PHASE2_TAX.gain),
  phase2Tax: usd(PHASE2_TAX.tax),
  phase2TaxRounded: usd(roundTo100(PHASE2_TAX.tax)),
  revisitPct: `${REVISIT_PCT}%`,
  riseToRevisit: wholePct(Math.round(riseToRevisit * 10) * 10),
} as const;
