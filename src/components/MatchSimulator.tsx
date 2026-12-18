import React from 'react';
import { DEVON_401K_PARAMS, HOUSEHOLD_PROFILE, simulateDevon401k } from '../data/householdData';
import { AlertTriangle, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';

interface MatchSimulatorProps {
  ratePct: number;
  onRateChange: (rate: number) => void;
}

const PRESETS = [
  { label: 'Current', rate: 3.5 },
  { label: 'Full Match (Recommended)', rate: 6.0 },
  { label: 'Stretch', rate: 10.0 },
  { label: '2026 IRS Max', rate: 17.25 },
];

const fmtMoney = (n: number, showSign = false) => {
  const abs = Math.round(Math.abs(n)).toLocaleString('en-US');
  if (n < 0) return `-$${abs}`;
  if (showSign && n > 0) return `+$${abs}`;
  return `$${abs}`;
};

export const MatchSimulator: React.FC<MatchSimulatorProps> = ({ ratePct, onRateChange }) => {
  const sim = simulateDevon401k(ratePct);
  const fullMatchReached = ratePct >= DEVON_401K_PARAMS.matchCapPct;
  const cashRunwayTight = sim.reserve12MoMonths < 5.2;

  // Bar proportions for visual comparison
  const maxAnnualBar = 35000;
  const currentTotalRet = sim.currentEmp + sim.currentMatch;
  const simTotalRet = sim.simEmp + sim.simMatch;

  const baseReservePct = Math.min(100, (sim.reserve12MoBase / 72000) * 100);
  const simReservePct = Math.min(100, (sim.reserve12MoSim / 72000) * 100);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive Take-Home vs. Reserve Simulator
          </div>
          <p className="mt-0.5 text-sm text-slate-600">
            Slide Devon’s 401(k) election to test cashflow trade-offs before changing payroll.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => {
            const active = Math.abs(ratePct - preset.rate) < 0.05;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onRateChange(preset.rate)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:text-teal-800'
                }`}
              >
                {preset.label} ({preset.rate}%)
              </button>
            );
          })}
        </div>
      </div>

      {/* Slider */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-baseline justify-between">
          <label htmlFor="devon-401k-slider" className="text-sm font-medium text-slate-700">
            Devon’s 401(k) Contribution Rate
          </label>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-2xl font-bold text-slate-900">
              {ratePct.toFixed(1)}%
            </span>
            <span className="tabular-nums text-xs text-slate-500">
              ({fmtMoney(sim.simEmp)}/yr of $24,500 IRS cap)
            </span>
          </div>
        </div>

        <input
          id="devon-401k-slider"
          type="range"
          min={3.5}
          max={17.25}
          step={0.25}
          value={ratePct}
          onChange={(e) => onRateChange(parseFloat(e.target.value))}
          className="advisor-slider mt-3 w-full"
        />

        <div className="mt-1.5 flex justify-between text-[11px] font-medium text-slate-500 tabular-nums">
          <span>3.5% Current</span>
          <span className="text-teal-700 font-semibold">6.0% Full Match</span>
          <span>10.0%</span>
          <span>17.25% Max ($24.5k)</span>
        </div>
      </div>

      {/* 4 Live Simulation KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Biweekly Take-Home
          </div>
          <div
            className={`mt-1 tabular-nums text-lg font-bold ${
              sim.biweeklyTakeHomeChange < -250
                ? 'text-amber-700'
                : sim.biweeklyTakeHomeChange < 0
                ? 'text-slate-900'
                : 'text-slate-500'
            }`}
          >
            {sim.biweeklyTakeHomeChange === 0
              ? '$0'
              : `${fmtMoney(sim.biweeklyTakeHomeChange)} / ck`}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            {fmtMoney(sim.monthlyTakeHomeChange)}/mo after 28.4% tax shield
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Free Match Captured
          </div>
          <div
            className={`mt-1 tabular-nums text-lg font-bold ${
              sim.deltaMatch > 0 ? 'text-teal-700' : 'text-amber-700'
            }`}
          >
            {fmtMoney(sim.deltaMatch, true)} / yr
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            {sim.missedMatchRemaining > 0
              ? `${fmtMoney(sim.missedMatchRemaining)} still missed`
              : '100% of $8,520 match captured'}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Annual Tax Savings
          </div>
          <div className="mt-1 tabular-nums text-lg font-bold text-teal-700">
            {fmtMoney(sim.annualTaxSavings, true)} / yr
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            Fed 24% + CO 4.4% pre-tax shield
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            10-Yr Retirement Delta
          </div>
          <div className="mt-1 tabular-nums text-lg font-bold text-indigo-700">
            {fmtMoney(sim.tenYearReserveDelta, true)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            {sim.immediateLeverage > 0
              ? `${sim.immediateLeverage.toFixed(2)}× instant leverage @ 7% real`
              : 'Baseline path (no change)'}
          </div>
        </div>
      </div>

      {/* Visual Trade-off Comparison Bars */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {/* Annual Retirement Funding Bar */}
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-teal-600" />
              Annual Devon 401(k) Inflow
            </span>
            <span className="tabular-nums text-teal-700">
              {fmtMoney(simTotalRet)} / yr
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                <span>Current (3.5% + match)</span>
                <span className="tabular-nums font-medium text-slate-700">
                  {fmtMoney(currentTotalRet)}
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-slate-400 transition-all duration-300"
                  style={{ width: `${(sim.currentEmp / maxAnnualBar) * 100}%` }}
                />
                <div
                  className="bg-slate-300 transition-all duration-300"
                  style={{ width: `${(sim.currentMatch / maxAnnualBar) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-600">
                <span className="font-medium">Simulated ({ratePct.toFixed(1)}% + match)</span>
                <span className="tabular-nums font-semibold text-teal-700">
                  {fmtMoney(simTotalRet)} ({fmtMoney(simTotalRet - currentTotalRet, true)})
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-teal-600 transition-all duration-300"
                  style={{ width: `${(sim.simEmp / maxAnnualBar) * 100}%` }}
                  title={`Employee: ${fmtMoney(sim.simEmp)}`}
                />
                <div
                  className="bg-emerald-400 transition-all duration-300"
                  style={{ width: `${(sim.simMatch / maxAnnualBar) * 100}%` }}
                  title={`Employer Match: ${fmtMoney(sim.simMatch)}`}
                />
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-[10px] text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-teal-600" /> Employee ({fmtMoney(sim.simEmp)})
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Employer Match ({fmtMoney(sim.simMatch)})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 12-Month Emergency Cash Reserve Impact */}
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span>12-Month Cash Reserve Runway</span>
            <span
              className={`tabular-nums ${
                cashRunwayTight ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {sim.reserve12MoMonths.toFixed(1)} mo / {HOUSEHOLD_PROFILE.targetCashMonths.toFixed(1)} mo goal
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                <span>Baseline Cash in 12 mo</span>
                <span className="tabular-nums font-medium text-slate-700">
                  {fmtMoney(sim.reserve12MoBase)} (6.0 mo)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-slate-300 transition-all duration-300"
                  style={{ width: `${baseReservePct}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-600">
                <span className="font-medium">Simulated Cash in 12 mo</span>
                <span className="tabular-nums font-semibold text-slate-800">
                  {fmtMoney(sim.reserve12MoSim)} ({sim.reserve12MoMonths.toFixed(1)} mo)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full transition-all duration-300 ${
                    cashRunwayTight ? 'bg-amber-500' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${simReservePct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-start gap-1.5 text-[11px]">
            {cashRunwayTight ? (
              <>
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span className="text-amber-800">
                  At {ratePct.toFixed(1)}%, cash reserve build slows significantly ({sim.reserve12MoMonths.toFixed(1)} mo in 12 mo). Consider stepping up to 6.0% first, then raising once cash hits 6.0 mo.
                </span>
              </>
            ) : fullMatchReached ? (
              <>
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                <span className="text-slate-600">
                  Sweet spot: captures 100% of free employer match while still growing liquid reserves to{' '}
                  <strong className="text-slate-800">{sim.reserve12MoMonths.toFixed(1)} months</strong> within 12 months.
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span className="text-amber-800">
                  Still forfeiting {fmtMoney(sim.missedMatchRemaining)}/yr in unrecoverable per-paycheck employer match.
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
