import React from 'react';
import { CASH_TARGET, HOUSEHOLD, PLAN_401K, roundTo100, simulateDevon401k, usd, usdSigned } from '../lib/model';
import { AlertTriangle, CheckCircle2, Eye, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';

interface MatchSimulatorProps {
  /** Live slider value. A preview only: nothing outside this widget reads it. */
  previewRate: number;
  /** Rate the headline numbers, goals and journal use. Changes only on Apply. */
  appliedRate: number;
  onPreviewChange: (rate: number) => void;
  onApply: () => void;
  onResetPreview: () => void;
  /** Applying is locked once BEN-01 is approved (reopen the alert to change it). */
  applyLocked: boolean;
}

const PRESETS = [
  { label: 'Current', rate: PLAN_401K.devonCurrentPct },
  { label: 'Full match', rate: PLAN_401K.matchCapPct },
  { label: 'Stretch', rate: 10.0 },
  { label: 'IRS max', rate: PLAN_401K.maxPct },
];

export const MatchSimulator: React.FC<MatchSimulatorProps> = ({
  previewRate,
  appliedRate,
  onPreviewChange,
  onApply,
  onResetPreview,
  applyLocked,
}) => {
  const sim = simulateDevon401k(previewRate);
  const isPreview = Math.abs(previewRate - appliedRate) > 0.001;
  const fullMatchReached = previewRate >= PLAN_401K.matchCapPct;
  const cashRunwayTight = sim.reserve12MoMonths < 5.2;

  const maxAnnualBar = 35000;
  const currentTotalRet = sim.currentEmp + sim.currentMatch;
  const simTotalRet = sim.simEmp + sim.simMatch;
  const baseReservePct = Math.min(100, (sim.reserve12MoBase / CASH_TARGET) * 100);
  const simReservePct = Math.min(100, (sim.reserve12MoSim / CASH_TARGET) * 100);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <Sparkles className="h-3.5 w-3.5" />
            Take-home vs. reserve simulator
          </div>
          <p className="mt-0.5 text-sm text-slate-700">
            Try a different 401(k) rate for Devon before changing payroll.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => {
            const active = Math.abs(previewRate - preset.rate) < 0.05;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onPreviewChange(preset.rate)}
                className={`min-h-9 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-teal-300 hover:text-teal-800'
                }`}
              >
                {preset.label} ({preset.rate}%)
              </button>
            );
          })}
        </div>
      </div>

      {/* Preview / applied state */}
      <div
        role="status"
        className={`mt-4 flex flex-col gap-2 rounded-lg px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between ${
          isPreview
            ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-300'
            : 'bg-teal-50 text-teal-900 ring-1 ring-teal-200'
        }`}
      >
        <span className="flex items-start gap-1.5">
          {isPreview ? (
            <Eye className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          {isPreview ? (
            <span>
              <strong>Preview only — not applied.</strong> Headline numbers, goals and the journal still use{' '}
              {appliedRate.toFixed(1)}%.
            </span>
          ) : (
            <span>
              <strong>Applied to the plan: {appliedRate.toFixed(1)}%.</strong> Move the slider to preview another rate.
            </span>
          )}
        </span>
        {isPreview && (
          <span className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onResetPreview}
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset preview
            </button>
            <button
              type="button"
              onClick={onApply}
              disabled={applyLocked}
              title={applyLocked ? 'Reopen BEN-01 to change the approved rate' : undefined}
              className="min-h-9 rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply {previewRate.toFixed(1)}%
            </button>
          </span>
        )}
      </div>
      {isPreview && applyLocked && (
        <p className="mt-1.5 text-xs text-amber-900">
          BEN-01 is already approved at {appliedRate.toFixed(1)}%. Reopen it to apply a different rate.
        </p>
      )}

      {/* Slider */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <label htmlFor="devon-401k-slider" className="text-sm font-medium text-slate-800">
            Devon’s 401(k) rate {isPreview && <span className="text-amber-700">(preview)</span>}
          </label>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-2xl font-bold text-slate-900">{previewRate.toFixed(1)}%</span>
            <span className="tabular-nums text-xs text-slate-600">
              {usd(sim.simEmp)}/yr of {usd(PLAN_401K.limit2026)} limit
            </span>
          </div>
        </div>

        <input
          id="devon-401k-slider"
          type="range"
          min={PLAN_401K.devonCurrentPct}
          max={PLAN_401K.maxPct}
          step={0.25}
          value={previewRate}
          onChange={(e) => onPreviewChange(parseFloat(e.target.value))}
          className="advisor-slider mt-4 w-full"
        />

        <div className="mt-2 flex justify-between text-xs font-medium text-slate-600 tabular-nums">
          <span>{PLAN_401K.devonCurrentPct}% now</span>
          <span className="font-semibold text-teal-700">6% full match</span>
          <span>{PLAN_401K.maxPct}% max</span>
        </div>
      </div>

      {/* Live preview KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Take-home</div>
          <div
            className={`mt-1 tabular-nums text-lg font-bold ${
              sim.perPaycheckTakeHomeChange < -250 ? 'text-amber-700' : 'text-slate-900'
            }`}
          >
            {Math.round(sim.perPaycheckTakeHomeChange) === 0 ? '$0' : `${usd(sim.perPaycheckTakeHomeChange)}`}
            <span className="text-xs font-medium text-slate-600"> /paycheck</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
            {usd(sim.monthlyTakeHomeChange)}/mo after the pre-tax effect
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Employer match gained</div>
          <div className={`mt-1 tabular-nums text-lg font-bold ${sim.deltaMatch > 0 ? 'text-teal-700' : 'text-amber-700'}`}>
            {usdSigned(sim.deltaMatch)}/yr
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
            {sim.missedMatchRemaining > 0
              ? `${usd(sim.missedMatchRemaining)} still uncollected`
              : `All ${usd(sim.simMatch)} of match collected`}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Tax deferred</div>
          <div className="mt-1 tabular-nums text-lg font-bold text-teal-700">{usd(sim.annualTaxDeferred)}/yr</div>
          <div className="mt-0.5 text-[11px] text-slate-600">24% federal + 4.4% Colorado, taxed at withdrawal</div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">10-year difference</div>
          <div className="mt-1 tabular-nums text-lg font-bold text-indigo-700">{usdSigned(roundTo100(sim.tenYearDelta))}</div>
          <div className="mt-0.5 text-[11px] text-slate-600">Assumes 7% real return</div>
        </div>
      </div>

      {/* Trade-off bars */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-teal-600" />
              Devon’s yearly 401(k) inflow
            </span>
            <span className="tabular-nums text-teal-700">{usd(simTotalRet)}/yr</span>
          </div>
          <div className="mt-3 space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-600">
                <span>Now ({PLAN_401K.devonCurrentPct}% + match)</span>
                <span className="tabular-nums font-medium text-slate-800">{usd(currentTotalRet)}</span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-slate-400" style={{ width: `${(sim.currentEmp / maxAnnualBar) * 100}%` }} />
                <div className="bg-slate-300" style={{ width: `${(sim.currentMatch / maxAnnualBar) * 100}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-700">
                <span className="font-medium">At {previewRate.toFixed(1)}% + match</span>
                <span className="tabular-nums font-semibold text-teal-700">
                  {usd(simTotalRet)} ({usdSigned(simTotalRet - currentTotalRet)})
                </span>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="bg-teal-600 transition-all duration-300" style={{ width: `${(sim.simEmp / maxAnnualBar) * 100}%` }} />
                <div className="bg-emerald-400 transition-all duration-300" style={{ width: `${(sim.simMatch / maxAnnualBar) * 100}%` }} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-teal-600" /> Devon ({usd(sim.simEmp)})
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" /> Employer ({usd(sim.simMatch)})
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800">
            <span>Cash reserve in 12 months</span>
            <span className={`tabular-nums ${cashRunwayTight ? 'text-amber-700' : 'text-slate-900'}`}>
              {sim.reserve12MoMonths.toFixed(1)} of {HOUSEHOLD.targetCashMonths.toFixed(1)} months
            </span>
          </div>
          <div className="mt-3 space-y-2.5">
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-600">
                <span>No change</span>
                <span className="tabular-nums font-medium text-slate-800">
                  {usd(sim.reserve12MoBase)} ({sim.reserve12MoBaseMonths.toFixed(1)} mo)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-slate-300" style={{ width: `${baseReservePct}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[11px] text-slate-700">
                <span className="font-medium">At {previewRate.toFixed(1)}%</span>
                <span className="tabular-nums font-semibold text-slate-900">
                  {usd(sim.reserve12MoSim)} ({sim.reserve12MoMonths.toFixed(1)} mo)
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full transition-all duration-300 ${cashRunwayTight ? 'bg-amber-500' : 'bg-indigo-600'}`}
                  style={{ width: `${simReservePct}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-2.5 flex items-start gap-1.5 text-[11px]">
            {cashRunwayTight ? (
              <>
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span className="text-amber-900">
                  At {previewRate.toFixed(1)}%, the cash reserve grows slowly. Consider 6.0% first, then raise it once cash reaches 6 months.
                </span>
              </>
            ) : fullMatchReached ? (
              <>
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                <span className="text-slate-700">
                  Collects the full employer match while cash still grows to{' '}
                  <strong className="text-slate-900">{sim.reserve12MoMonths.toFixed(1)} months</strong> in 12 months.
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <span className="text-amber-900">
                  Still leaves {usd(sim.missedMatchRemaining)}/yr of employer match uncollected; missed match can't be recovered later.
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
