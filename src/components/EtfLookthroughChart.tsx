import React, { useState } from 'react';
import {
  HOUSEHOLD_PROFILE,
  LOOKTHROUGH_ISSUERS,
  SURFACE_HOLDINGS,
} from '../data/householdData';
import { Eye, Layers, ShieldAlert, SlidersHorizontal } from 'lucide-react';

interface EtfLookthroughChartProps {
  compact?: boolean;
}

type ViewMode = 'lookthrough' | 'surface' | 'rebalance';

export const EtfLookthroughChart: React.FC<EtfLookthroughChartProps> = ({ compact = false }) => {
  const [mode, setMode] = useState<ViewMode>('lookthrough');

  const maxPct = 13.0; // Chart x-axis scale (0% to 13%)
  const policyCapPct = 6.0;
  const policyCapLeft = `${(policyCapPct / maxPct) * 100}%`;

  const top3Current = LOOKTHROUGH_ISSUERS.slice(0, 3).reduce(
    (sum, item) =>
      sum + item.sources.direct + item.sources.vti + item.sources.qqq + item.sources.vgt,
    0
  );
  const top3Rebalanced = LOOKTHROUGH_ISSUERS.slice(0, 3).reduce(
    (sum, item) => sum + item.rebalancedPct,
    0
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
      {/* Header & Mode Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
            <Layers className="h-3.5 w-3.5" />
            ETF Look-Through Concentration X-Ray
          </div>
          <p className="mt-0.5 text-sm text-slate-600">
            Decomposes VTI, QQQ, and VGT into underlying single-issuer weights across $475,000 total portfolio.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-white p-1 self-start">
          <button
            type="button"
            onClick={() => setMode('lookthrough')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              mode === 'lookthrough'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Look-Through
          </button>
          <button
            type="button"
            onClick={() => setMode('surface')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              mode === 'surface'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Surface View
          </button>
          <button
            type="button"
            onClick={() => setMode('rebalance')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
              mode === 'rebalance'
                ? 'bg-teal-700 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Preview Trim
          </button>
        </div>
      </div>

      {/* Summary Risk Pills */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Top-3 Issuers Combined
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`tabular-nums text-lg font-bold ${
                mode === 'rebalance' ? 'text-teal-700' : 'text-amber-700'
              }`}
            >
              {mode === 'rebalance' ? `${top3Rebalanced.toFixed(1)}%` : `${top3Current.toFixed(1)}%`}
            </span>
            <span className="text-xs text-slate-500">
              {mode === 'rebalance' ? 'down from 26.8%' : 'NVDA + AAPL + MSFT'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Info Tech Sector Exposure
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`tabular-nums text-lg font-bold ${
                mode === 'surface'
                  ? 'text-slate-700'
                  : mode === 'rebalance'
                  ? 'text-teal-700'
                  : 'text-rose-700'
              }`}
            >
              {mode === 'surface' ? '14.0%' : mode === 'rebalance' ? '32.1%' : '45.2%'}
            </span>
            <span className="text-xs text-slate-500">
              {mode === 'surface'
                ? 'Only VGT visible on surface'
                : mode === 'rebalance'
                ? 'down -13.1 pts (cap 28%)'
                : 'IPS Policy Cap: 28.0%'}
            </span>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Est. -30% Tech Drawdown
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span
              className={`tabular-nums text-lg font-bold ${
                mode === 'rebalance' ? 'text-teal-700' : 'text-slate-900'
              }`}
            >
              {mode === 'rebalance' ? '-$45,700' : '-$64,400'}
            </span>
            <span className="text-xs text-slate-500">
              {mode === 'rebalance' ? 'saves $18.7k tail risk' : 'current stress test'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4">
        {mode === 'lookthrough' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                True Underlying Single-Issuer Weight (% of $475k Portfolio)
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" /> Direct RSU/ESPP
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" /> Inside VTI
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" /> Inside QQQ
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" /> Inside VGT
                </span>
              </div>
            </div>

            <div className="relative space-y-3 pt-4">
              {/* Policy Cap Vertical Line */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-rose-400"
                style={{ left: `calc(72px + (100% - 148px) * ${policyCapPct / maxPct})` }}
              >
                <span className="absolute -top-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                  6.0% IPS Cap
                </span>
              </div>

              {LOOKTHROUGH_ISSUERS.slice(0, compact ? 5 : 6).map((issuer) => {
                const total =
                  issuer.sources.direct +
                  issuer.sources.vti +
                  issuer.sources.qqq +
                  issuer.sources.vgt;
                const dollars = Math.round(
                  (HOUSEHOLD_PROFILE.totalPortfolioValue * total) / 100
                );
                const overCap = total > issuer.policyCapPct;

                return (
                  <div key={issuer.ticker} className="flex items-center gap-3">
                    <div className="w-16 shrink-0">
                      <div className="text-xs font-bold text-slate-900">{issuer.ticker}</div>
                      <div className="truncate text-[10px] text-slate-500">{issuer.company}</div>
                    </div>

                    <div className="relative flex h-6 flex-1 overflow-hidden rounded-md bg-slate-100">
                      {issuer.sources.direct > 0 && (
                        <div
                          className="h-full bg-amber-500 transition-all duration-300"
                          style={{ width: `${(issuer.sources.direct / maxPct) * 100}%` }}
                          title={`Direct equity: ${issuer.sources.direct.toFixed(1)}%`}
                        />
                      )}
                      {issuer.sources.vti > 0 && (
                        <div
                          className="h-full bg-teal-600 transition-all duration-300"
                          style={{ width: `${(issuer.sources.vti / maxPct) * 100}%` }}
                          title={`Via VTI: ${issuer.sources.vti.toFixed(1)}%`}
                        />
                      )}
                      {issuer.sources.qqq > 0 && (
                        <div
                          className="h-full bg-blue-600 transition-all duration-300"
                          style={{ width: `${(issuer.sources.qqq / maxPct) * 100}%` }}
                          title={`Via QQQ: ${issuer.sources.qqq.toFixed(1)}%`}
                        />
                      )}
                      {issuer.sources.vgt > 0 && (
                        <div
                          className="h-full bg-indigo-500 transition-all duration-300"
                          style={{ width: `${(issuer.sources.vgt / maxPct) * 100}%` }}
                          title={`Via VGT: ${issuer.sources.vgt.toFixed(1)}%`}
                        />
                      )}
                    </div>

                    <div className="w-20 shrink-0 text-right tabular-nums">
                      <div
                        className={`text-xs font-bold ${
                          overCap ? 'text-rose-700' : 'text-slate-800'
                        }`}
                      >
                        {total.toFixed(1)}%
                      </div>
                      <div className="text-[10px] text-slate-500">
                        ${(dollars / 1000).toFixed(1)}k
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50/80 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200/80">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Hidden overlap detected:</strong> NVDA appears as just 5.0% in your brokerage holdings list, yet VTI (+2.3%), QQQ (+1.9%), and VGT (+2.1%) more than double your true risk to <strong>11.3% ($53.7k)</strong>.
              </span>
            </div>
          </div>
        )}

        {mode === 'surface' && (
          <div>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Standard Brokerage Holdings View (What Balance Trackers Show)
              </span>
              <span className="text-[11px] text-slate-500">Total: $475,000</span>
            </div>

            {/* Stacked allocation bar */}
            <div className="flex h-7 w-full overflow-hidden rounded-lg bg-slate-100">
              {SURFACE_HOLDINGS.map((h) => (
                <div
                  key={h.ticker}
                  style={{ width: `${h.weightPct}%`, backgroundColor: h.color }}
                  className="h-full border-r border-white/40 transition-all"
                  title={`${h.ticker}: ${h.weightPct}% ($${h.value.toLocaleString()})`}
                />
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SURFACE_HOLDINGS.map((h) => (
                <div
                  key={h.ticker}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 shrink-0 rounded-xs"
                      style={{ backgroundColor: h.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900">{h.ticker}</span>
                        <span className="truncate text-[11px] text-slate-500">{h.account}</span>
                      </div>
                      <div className="truncate text-[11px] text-slate-600">{h.name}</div>
                    </div>
                  </div>
                  <div className="shrink-0 pl-2 text-right tabular-nums">
                    <div className="text-xs font-bold text-slate-900">{h.weightPct.toFixed(1)}%</div>
                    <div className="text-[10px] text-slate-500">
                      ${(h.value / 1000).toFixed(1)}k
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              On the surface, no single stock exceeds 5.0% and Tech looks like 14.0% (VGT). Switch to{' '}
              <button
                type="button"
                onClick={() => setMode('lookthrough')}
                className="font-semibold text-indigo-700 underline underline-offset-2"
              >
                Look-Through
              </button>{' '}
              to see the actual constituent overlap.
            </p>
          </div>
        )}

        {mode === 'rebalance' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Simulated Post-Trim Exposure ($50k VGT → VTI/VXUS in IRA + $12k NVDA LTCG trim)
              </span>
              <div className="flex items-center gap-3 text-[11px] text-slate-600">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-slate-300" /> Current
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-600" /> Post-Rebalance
                </span>
              </div>
            </div>

            <div className="relative space-y-3 pt-4">
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-10 border-l-2 border-dashed border-rose-400"
                style={{ left: `calc(72px + (100% - 148px) * ${policyCapPct / maxPct})` }}
              >
                <span className="absolute -top-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                  6.0% Cap
                </span>
              </div>

              {LOOKTHROUGH_ISSUERS.slice(0, compact ? 5 : 6).map((issuer) => {
                const currentTotal =
                  issuer.sources.direct +
                  issuer.sources.vti +
                  issuer.sources.qqq +
                  issuer.sources.vgt;
                const delta = issuer.rebalancedPct - currentTotal;

                return (
                  <div key={issuer.ticker} className="flex items-center gap-3">
                    <div className="w-16 shrink-0">
                      <div className="text-xs font-bold text-slate-900">{issuer.ticker}</div>
                      <div className="text-[10px] text-slate-500">
                        {delta < 0 ? `${delta.toFixed(1)} pts` : `+${delta.toFixed(1)} pts`}
                      </div>
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full bg-slate-300 transition-all duration-300"
                          style={{ width: `${(currentTotal / maxPct) * 100}%` }}
                        />
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full transition-all duration-300 ${
                            issuer.rebalancedPct <= policyCapPct ? 'bg-teal-600' : 'bg-amber-500'
                          }`}
                          style={{ width: `${(issuer.rebalancedPct / maxPct) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="w-20 shrink-0 text-right tabular-nums">
                      <div className="text-[10px] text-slate-400 line-through">
                        {currentTotal.toFixed(1)}%
                      </div>
                      <div className="text-xs font-bold text-teal-700">
                        {issuer.rebalancedPct.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-lg bg-teal-50/80 px-3 py-2 text-xs text-teal-900 ring-1 ring-teal-200/80">
              <strong>Tax-aware sequencing:</strong> Executing the $50,000 VGT rotation inside Maya & Devon’s Roth IRA / 401(k) incurs <strong>$0 capital gains tax</strong>, while pairing the optional $12k NVDA LTCG trim (~$340 est. tax) brings NVDA below the 6.0% single-issuer cap.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
