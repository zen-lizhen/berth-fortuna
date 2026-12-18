import { describe, expect, it } from 'vitest';
import { buildAlerts, INITIAL_CHECKLIST, INITIAL_JOURNAL } from '../data/householdData';
import {
  CASH_SWEEP,
  CO_529,
  DCFSA_GAIN_OVER_CREDIT,
  DEPENDENT_CARE,
  EXPOSURE_NOW,
  EXPOSURE_PHASE1,
  EXPOSURE_PHASE2,
  PHASE2_TAX,
  PORTFOLIO_TOTAL,
  PRT03,
  PRT04,
  RETIREMENT_NOW,
  SAFE_HARBOR,
  TAX02,
  TLH,
  householdRetirement,
  roundTo100,
  simulateDevon401k,
} from './model';

const one = (n: number) => Math.round(n * 10) / 10;

describe('BEN-01 401(k) match', () => {
  const s = simulateDevon401k(6);
  it('reconciles the recommended 6% election', () => {
    expect(s.currentEmp).toBe(4970);
    expect(s.simEmp).toBe(8520);
    expect(s.deltaMatch).toBe(3550);
    expect(Math.round(s.annualTaxDeferred)).toBe(1008);
    expect(Math.round(s.perPaycheckTakeHomeChange)).toBe(-98);
    expect(Math.round(s.monthlyTakeHomeChange)).toBe(-212);
    expect(one(s.reserve12MoMonths)).toBe(5.8);
    expect(roundTo100(s.tenYearDelta)).toBe(98100);
    expect(s.matchPerPaycheckNow.toFixed(2)).toBe('191.15');
    expect(s.matchPerPaycheckSim.toFixed(2)).toBe('327.69');
  });
  it('derives household retirement totals', () => {
    expect(RETIREMENT_NOW).toBe(41900);
    expect(householdRetirement(6)).toBe(49000);
  });
});

describe('TAX-02 dependent care', () => {
  it('uses the $7,500 Dependent Care FSA limit and counts payroll tax', () => {
    expect(DEPENDENT_CARE.credit2026).toBe(1200);
    expect(DEPENDENT_CARE.dcfsaLimit).toBe(7500);
    expect(DEPENDENT_CARE.dcfsaElection).toBe(7400);
    expect(DEPENDENT_CARE.dcfsaIncomeTax).toBe(2102);
    expect(DEPENDENT_CARE.dcfsaFica).toBe(566);
    expect(DEPENDENT_CARE.creditLeftAfterDcfsa).toBe(0);
    expect(DEPENDENT_CARE.dcfsaTotal).toBe(2668);
    expect(DCFSA_GAIN_OVER_CREDIT).toBe(1468);
    expect(TAX02.headline).toBe('+$1,200 on the 2026 return');
  });
});

describe('PRT-03 harvest', () => {
  it('splits the loss into 2026 benefit and carryforward', () => {
    expect(TLH.loss).toBe(4847);
    expect(TLH.proceeds).toBe(37597);
    expect(TLH.benefit2026).toBe(852);
    expect(TLH.carryforward).toBe(1847);
    expect(PRT03.headline).toBe('$852 tax saved in 2026 + $1,847 carryforward');
  });
});

describe('PRT-04 look-through', () => {
  it('matches the current exposure', () => {
    expect(PORTFOLIO_TOTAL).toBe(475000);
    expect(one(EXPOSURE_NOW.issuers.NVDA.pct)).toBe(11.3);
    expect(one(EXPOSURE_NOW.issuers.AAPL.pct)).toBe(9.5);
    expect(one(EXPOSURE_NOW.issuers.MSFT.pct)).toBe(6.0);
    expect(one(EXPOSURE_NOW.top3Pct)).toBe(26.8);
    expect(one(EXPOSURE_NOW.techPct)).toBe(45.2);
    expect(Math.round(EXPOSURE_NOW.techShock30 / 100) / 10).toBe(64.4);
  });
  it('shows phase 1 alone is not enough', () => {
    expect(one(EXPOSURE_PHASE1.issuers.NVDA.pct)).toBe(9.5);
    expect(one(EXPOSURE_PHASE1.techPct)).toBe(33.9);
  });
  it('brings every company under the 6% cap after both phases', () => {
    expect(EXPOSURE_PHASE2.total).toBe(475000);
    expect(one(EXPOSURE_PHASE2.issuers.NVDA.pct)).toBe(5.0);
    expect(one(EXPOSURE_PHASE2.issuers.AAPL.pct)).toBe(5.1);
    expect(one(EXPOSURE_PHASE2.issuers.MSFT.pct)).toBe(4.8);
    expect(one(EXPOSURE_PHASE2.top3Pct)).toBe(14.9);
    expect(one(EXPOSURE_PHASE2.techPct)).toBe(28.3);
    Object.values(EXPOSURE_PHASE2.issuers).forEach((i) => expect(i.pct).toBeLessThanOrEqual(6));
    expect(PHASE2_TAX.gain).toBe(19950);
    expect(PHASE2_TAX.tax).toBe(4628);
    expect(PRT04.headline).toBe('NVDA 11.3% → 5.0% after both phases');
  });
});

describe('Other figures', () => {
  it('uses the 110% safe harbor above $150k AGI', () => {
    expect(SAFE_HARBOR.required).toBe(59400);
    expect(SAFE_HARBOR.projectedWithholding).toBe(56160);
    expect(SAFE_HARBOR.shortfall).toBe(3240);
  });
  it('reconciles journal figures', () => {
    expect(CASH_SWEEP.gain).toBe(1743);
    expect(CO_529.saving).toBe(211);
  });
});

describe('One source of truth', () => {
  const alerts = buildAlerts(6);
  const byCode = Object.fromEntries(alerts.map((a) => [a.code, a]));
  it('alert headlines use the shared figures', () => {
    expect(byCode['PRT-03'].headlineValue).toBe(PRT03.headline);
    expect(byCode['TAX-02'].headlineValue).toBe(TAX02.headline);
    expect(byCode['PRT-04'].headlineValue).toBe(PRT04.headline);
    expect(byCode['BEN-01'].headlineValue).toBe('+$3,550/yr employer match');
  });
  it('orders the guided path by deadline, then impact', () => {
    expect([...alerts].sort((a, b) => a.tourOrder - b.tourOrder).map((a) => a.code)).toEqual([
      'PRT-03',
      'BEN-01',
      'TAX-02',
      'PRT-04',
    ]);
  });
  it('no stale figures from the old demo remain', () => {
    const text = JSON.stringify({ alerts, INITIAL_CHECKLIST, INITIAL_JOURNAL });
    ['$5,000 Dependent', '$1,163', '5.7%', '18.6%', '$340', '$1,420', '$1,690', 'zero', 'Zero', 'immutable', 'verified'].forEach(
      (stale) => expect(text).not.toContain(stale)
    );
  });
});
