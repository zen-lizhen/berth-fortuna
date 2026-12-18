import React, { useState } from 'react';
import {
  EXPOSURE_NOW,
  EXPOSURE_PHASE1,
  EXPOSURE_PHASE2,
  Exposure,
  HOLDINGS_NOW,
  ISSUERS,
  PHASE2_TAX,
  POLICY,
  PORTFOLIO_TOTAL,
  REBALANCE,
  pct1,
  usd,
  usdK,
} from '../lib/model';
import { Eye, Layers, ShieldAlert, SlidersHorizontal } from 'lucide-react';

interface EtfLookthroughChartProps {
  compact?: boolean;
}

type ViewMode = 'lookthrough' | 'surface' | 'plan';
type PlanPhase = 'phase1' | 'phase2';

const SOURCE_COLORS: { key: 'NVDA' | 'AAPL' | 'VTI' | 'QQQ' | 'VGT'; label: string; className: string }[] = [
  { key: 'NVDA', label: 'Direct stock', className: 'bg-amber-500' },
  { key: 'AAPL', label: 'Direct stock', className: 'bg-amber-500' },
  { key: 'VTI', label: 'Inside VTI', className: 'bg-teal-600' },
  { key: 'QQQ', label: 'Inside QQQ', className: 'bg-blue-600' },
  { key: 'VGT', label: 'Inside VGT', className: 'bg-indigo-500' },
];

const MAX_PCT = 13;
// Row layout: 64px label + 12px gap | bar | 12px gap + 80px value
const capLeft = `calc(76px + (100% - 168px) * ${POLICY.singleIssuerCapPct / MAX_PCT})`;

const CapLine: React.FC = () => (
  <div className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-rose-400" style={{ left: capLeft }}>
    <span className="absolute -top-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
      {pct1(POLICY.singleIssuerCapPct)} cap
    </span>
  </div>
);

const techOutOfBand = (e: Exposure) => e.techPct > POLICY.techTargetPct + POLICY.techBandPts;

export const EtfLookthroughChart: React.FC<EtfLookthroughChartProps> = ({ compact = false }) => {
  const [mode, setMode] = useState<ViewMode>('lookthrough');
  const [phase, setPhase] = useState<PlanPhase>('phase2');
  const plan = phase === 'phase1' ? EXPOSURE_PHASE1 : EXPOSURE_PHASE2;
  const shown = mode === 'plan' ? plan : EXPOSURE_NOW;
  const issuers = ISSUERS.slice(0, compact ? 5 : 6);
  const surfaceVgtPct = ((HOLDINGS_NOW.find((h) => h.ticker === 'VGT')?.value ?? 0) / PORTFOLIO_TOTAL) * 100;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            <Layers className="h-3.5 w-3.5" />
            ETF look-through
          </div>
          <p className="mt-0.5 text-sm text-slate-700">
            Counts the companies inside VTI, QQQ and VGT across the {usd(PORTFOLIO_TOTAL)} portfolio.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1 self-stretch rounded-lg border border-slate-300 bg-white p-1 sm:inline-flex sm:self-start">
          {(
            [
              ['lookthrough', 'Look-through', Layers],
              ['surface', 'Surface view', Eye],
              ['plan', 'Plan', SlidersHorizontal],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`flex min-h-9 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition sm:px-2.5 ${
                mode === key ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <Icon className="hidden h-3.5 w-3.5 sm:block" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'plan' && (
        <div className="mt-3 inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
          {(
            [
              ['phase1', 'Phase 1 only ($0 tax)'],
              ['phase2', `Phase 1 + 2 (≈${usd(PHASE2_TAX.tax)} tax)`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPhase(key)}
              className={`min-h-9 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                phase === key ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Summary */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Top 3 companies</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`tabular-nums text-lg font-bold ${mode === 'plan' ? 'text-teal-700' : 'text-amber-700'}`}>
              {pct1(shown.top3Pct)}
            </span>
            <span className="text-xs text-slate-600">
              {mode === 'plan' ? `from ${pct1(EXPOSURE_NOW.top3Pct)}` : 'NVDA + AAPL + MSFT'}
            </span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Tech sector</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`tabular-nums text-lg font-bold ${
                mode === 'surface' ? 'text-slate-800' : techOutOfBand(shown) ? 'text-rose-700' : 'text-teal-700'
              }`}
            >
              {mode === 'surface' ? pct1(surfaceVgtPct) : pct1(shown.techPct)}
            </span>
            <span className="text-xs text-slate-600">
              {mode === 'surface'
                ? 'only VGT looks like tech'
                : `target ${pct1(POLICY.techTargetPct)} ± ${POLICY.techBandPts} pts${techOutOfBand(shown) ? ' · outside' : ' · inside'}`}
            </span>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-600">Loss if tech drops 30%</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className={`tabular-nums text-lg font-bold ${mode === 'plan' ? 'text-teal-700' : 'text-slate-900'}`}>
              -{usdK(shown.techShock30)}
            </span>
            <span className="text-xs text-slate-600">
              {mode === 'plan' ? `from -${usdK(EXPOSURE_NOW.techShock30)}` : 'estimate'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        {mode === 'lookthrough' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">Share of portfolio by company, counting fund holdings</span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-700">
                {[
                  ['bg-amber-500', 'Direct stock'],
                  ['bg-teal-600', 'Inside VTI'],
                  ['bg-blue-600', 'Inside QQQ'],
                  ['bg-indigo-500', 'Inside VGT'],
                ].map(([c, l]) => (
                  <span key={l} className="flex items-center gap-1.5">
                    <span className={`h-2.5 w-2.5 rounded-xs ${c}`} /> {l}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative space-y-3 pt-5">
              <CapLine />
              {issuers.map(({ ticker, company }) => {
                const e = EXPOSURE_NOW.issuers[ticker];
                const over = e.pct > POLICY.singleIssuerCapPct;
                return (
                  <div key={ticker} className="flex items-center gap-3">
                    <div className="w-16 shrink-0">
                      <div className="text-xs font-bold text-slate-900">{ticker}</div>
                      <div className="truncate text-[11px] text-slate-600">{company}</div>
                    </div>
                    <div className="relative flex h-6 flex-1 overflow-hidden rounded-md bg-slate-100">
                      {SOURCE_COLORS.map(({ key, className, label }) => {
                        const part = e.parts[key];
                        if (!part) return null;
                        return (
                          <div
                            key={key}
                            className={`h-full ${className}`}
                            style={{ width: `${(part / MAX_PCT) * 100}%` }}
                            title={`${label}: ${pct1(part)}`}
                          />
                        );
                      })}
                    </div>
                    <div className="w-20 shrink-0 text-right tabular-nums">
                      <div className={`text-xs font-bold ${over ? 'text-rose-700' : 'text-slate-900'}`}>{pct1(e.pct)}</div>
                      <div className="text-[11px] text-slate-600">{usdK(e.dollars)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50/80 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200/80">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Hidden overlap:</strong> the brokerage shows NVDA at{' '}
                {pct1(EXPOSURE_NOW.issuers.NVDA.parts.NVDA ?? 0)}, but VTI, QQQ and VGT hold NVDA too, so the real share is{' '}
                <strong>
                  {pct1(EXPOSURE_NOW.issuers.NVDA.pct)} ({usdK(EXPOSURE_NOW.issuers.NVDA.dollars)})
                </strong>
                .
              </span>
            </div>
          </div>
        )}

        {mode === 'surface' && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800">What a typical brokerage view shows</span>
              <span className="text-[11px] text-slate-600">Total {usd(PORTFOLIO_TOTAL)}</span>
            </div>
            <div className="flex h-7 w-full overflow-hidden rounded-lg bg-slate-100">
              {HOLDINGS_NOW.map((h) => (
                <div
                  key={h.ticker}
                  style={{ width: `${(h.value / PORTFOLIO_TOTAL) * 100}%`, backgroundColor: h.color }}
                  className="h-full border-r border-white/40"
                  title={`${h.ticker}: ${pct1((h.value / PORTFOLIO_TOTAL) * 100)}`}
                />
              ))}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {HOLDINGS_NOW.map((h) => (
                <div key={h.ticker} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="h-3 w-3 shrink-0 rounded-xs" style={{ backgroundColor: h.color }} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">{h.ticker}</span>
                        <span className="truncate text-[11px] text-slate-600">{h.account}</span>
                      </div>
                      <div className="truncate text-[11px] text-slate-700">{h.name}</div>
                    </div>
                  </div>
                  <div className="shrink-0 pl-2 text-right tabular-nums">
                    <div className="text-xs font-bold text-slate-900">{pct1((h.value / PORTFOLIO_TOTAL) * 100)}</div>
                    <div className="text-[11px] text-slate-600">{usdK(h.value)}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-700">
              On the surface no single stock is above 5% and tech looks like {pct1(surfaceVgtPct)}. Switch to{' '}
              <button type="button" onClick={() => setMode('lookthrough')} className="font-semibold text-indigo-700 underline underline-offset-2">
                Look-through
              </button>{' '}
              to see the overlap.
            </p>
          </div>
        )}

        {mode === 'plan' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800">
                {phase === 'phase1'
                  ? `Phase 1: ${usd(REBALANCE.phase1.sellVgt)} VGT → VTI + IXUS in ${REBALANCE.phase1.account}`
                  : 'Phase 1 + Phase 2: also sell the legacy NVDA and AAPL lots, buy VTI'}
              </span>
              <div className="flex items-center gap-3 text-[11px] text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" /> Now
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" /> After
                </span>
              </div>
            </div>
            <div className="relative space-y-3 pt-5">
              <CapLine />
              {issuers.map(({ ticker }) => {
                const nowPct = EXPOSURE_NOW.issuers[ticker].pct;
                const afterPct = plan.issuers[ticker].pct;
                const delta = afterPct - nowPct;
                const over = afterPct > POLICY.singleIssuerCapPct;
                return (
                  <div key={ticker} className="flex items-center gap-3">
                    <div className="w-16 shrink-0">
                      <div className="text-xs font-bold text-slate-900">{ticker}</div>
                      <div className="text-[11px] text-slate-600">
                        {delta < 0 ? `${delta.toFixed(1)} pts` : `+${delta.toFixed(1)} pts`}
                      </div>
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full bg-slate-300" style={{ width: `${(nowPct / MAX_PCT) * 100}%` }} />
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-all duration-300 ${over ? 'bg-amber-500' : 'bg-teal-600'}`}
                          style={{ width: `${(afterPct / MAX_PCT) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="w-20 shrink-0 text-right tabular-nums">
                      <div className="text-[11px] text-slate-500 line-through">{pct1(nowPct)}</div>
                      <div className={`text-xs font-bold ${over ? 'text-amber-700' : 'text-teal-700'}`}>{pct1(afterPct)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              className={`mt-4 rounded-lg px-3 py-2 text-xs ring-1 ${
                phase === 'phase1' ? 'bg-amber-50/80 text-amber-900 ring-amber-200' : 'bg-teal-50/80 text-teal-900 ring-teal-200'
              }`}
            >
              {phase === 'phase1' ? (
                <>
                  <strong>Not enough on its own:</strong> Phase 1 costs $0 in tax but leaves NVDA at{' '}
                  {pct1(EXPOSURE_PHASE1.issuers.NVDA.pct)}, AAPL at {pct1(EXPOSURE_PHASE1.issuers.AAPL.pct)} and tech at{' '}
                  {pct1(EXPOSURE_PHASE1.techPct)}.
                </>
              ) : (
                <>
                  <strong>Both phases:</strong> every company is under the {pct1(POLICY.singleIssuerCapPct)} cap and tech is{' '}
                  {pct1(EXPOSURE_PHASE2.techPct)} (inside the band). Phase 2 realizes {usd(PHASE2_TAX.gain)} of gains, about{' '}
                  {usd(PHASE2_TAX.tax)} in tax before any loss offsets. Review with a CFP® professional first.
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
