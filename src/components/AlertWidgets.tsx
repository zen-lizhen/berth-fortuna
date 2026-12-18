import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react';

export const TaxCreditCompareWidget: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<'2026' | '2027'>('2026');

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          2026 Form 2441 Recovery vs. 2027 DCFSA Optimization
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 self-start">
          <button
            type="button"
            onClick={() => setSelectedYear('2026')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              selectedYear === '2026'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2026 Now (Form 2441)
          </button>
          <button
            type="button"
            onClick={() => setSelectedYear('2027')}
            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
              selectedYear === '2027'
                ? 'bg-teal-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            2027 Plan (DCFSA + 2441)
          </button>
        </div>
      </div>

      {selectedYear === '2026' ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Ledger Childcare Spend</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">$7,400</div>
            <div className="text-[11px] text-slate-500">Oakridge Youth Care · 11 ACH entries</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Qualifying Cap (2 Kids)</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">$6,000 × 20%</div>
            <div className="text-[11px] text-slate-500">IRC §21 floor rate at $330k AGI</div>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/60 p-3">
            <div className="text-[11px] font-semibold text-teal-800">Immediate Tax Credit</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-teal-700">+$1,200</div>
            <div className="text-[11px] text-teal-800">Direct federal tax reduction on 2026 return</div>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">2027 DCFSA Pre-Tax</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">$5,000</div>
            <div className="text-[11px] text-slate-500">Saves $1,420 (28.4% Fed + CO)</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-500">Remaining Form 2441 Cap</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">$1,000 × 20%</div>
            <div className="text-[11px] text-slate-500">+$200 extra credit on 2nd child cap</div>
          </div>
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3">
            <div className="text-[11px] font-semibold text-indigo-800">Combined 2027 Savings</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-indigo-700">+$1,620 / yr</div>
            <div className="text-[11px] text-indigo-800">+$420/yr better than Form 2441 alone</div>
          </div>
        </div>
      )}
    </div>
  );
};

export const TlhSwapWidget: React.FC = () => {
  const accounts = [
    { name: 'Joint Taxable', status: 'Clear (Pause DRIP!)', warn: true },
    { name: 'Maya 401(k)', status: 'Clear · 0 buys (30d)', warn: false },
    { name: 'Devon 401(k)', status: 'Clear · 0 buys (30d)', warn: false },
    { name: 'Maya Roth IRA', status: 'Clear · 0 buys (30d)', warn: false },
    { name: 'Devon Trad IRA', status: 'Clear · 0 buys (30d)', warn: false },
    { name: 'Family HSA', status: 'Clear · 0 buys (30d)', warn: false },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
        <ShieldCheck className="h-3.5 w-3.5" />
        Lot-Level Swap Blueprint & 6-Account Wash-Sale Guard
      </div>

      {/* Swap Flow */}
      <div className="mt-3 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <div className="flex-1 rounded-lg border border-rose-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700">
              Sell (SpecID)
            </span>
            <span className="font-mono-code text-[11px] text-slate-500">Lot #TLH-4418</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">VXUS</span>
            <span className="tabular-nums text-sm font-bold text-rose-700">-$4,847 ST Loss</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            655 sh · Basis $64.80 → Mark $57.40 · Index: FTSE ex-US
          </div>
        </div>

        <div className="flex justify-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
            <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0" />
          </div>
        </div>

        <div className="flex-1 rounded-lg border border-teal-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-teal-700">
              Buy Replacement
            </span>
            <span className="text-[11px] font-medium text-teal-700">0.99 Correlation</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">IXUS</span>
            <span className="tabular-nums text-sm font-bold text-teal-700">~$37,597</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            0.07% ER · Index: MSCI ACWI ex-USA IMI (Distinct)
          </div>
        </div>
      </div>

      {/* 6-Account Wash-Sale Matrix */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {accounts.map((acc) => (
          <div
            key={acc.name}
            className={`flex items-start gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] ${
              acc.warn
                ? 'border-amber-200 bg-amber-50/80 text-amber-900'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {acc.warn ? (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
            )}
            <div className="min-w-0">
              <div className="font-semibold text-slate-800 truncate">{acc.name}</div>
              <div className="truncate text-[10px]">{acc.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
