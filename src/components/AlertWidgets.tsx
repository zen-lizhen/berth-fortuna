import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { DCFSA_GAIN_OVER_CREDIT, DEPENDENT_CARE, TLH, usd, usdSigned } from '../lib/model';

export const TaxCreditCompareWidget: React.FC = () => {
  const [view, setView] = useState<'2026' | 'next'>('2026');
  const d = DEPENDENT_CARE;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          2026 credit vs. next plan year’s Dependent Care FSA
        </div>
        <div className="inline-flex self-start rounded-lg border border-slate-300 bg-white p-0.5">
          {(
            [
              ['2026', '2026 return (credit)'],
              ['next', 'Next plan year (FSA)'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              className={`min-h-9 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                view === key ? 'bg-teal-700 text-white' : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === '2026' ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-600">Childcare paid in 2026</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">{usd(d.careSpend)}</div>
            <div className="text-[11px] text-slate-600">
              {d.provider} · {d.payments} payments
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-medium text-slate-600">Credit formula (2 children)</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">
              {usd(d.creditExpenseCap)} × {Math.round(d.creditRate * 100)}%
            </div>
            <div className="text-[11px] text-slate-600">Expense cap × rate at this income</div>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/60 p-3">
            <div className="text-[11px] font-semibold text-teal-800">2026 credit</div>
            <div className="mt-1 tabular-nums text-lg font-bold text-teal-700">{usdSigned(d.credit2026)}</div>
            <div className="text-[11px] text-teal-900">Lowers 2026 federal tax</div>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-medium text-slate-600">FSA election (limit {usd(d.dcfsaLimit)})</div>
              <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">{usd(d.dcfsaElection)}</div>
              <div className="text-[11px] text-slate-600">
                Saves {usd(d.dcfsaIncomeTax)} income tax + {usd(d.dcfsaFica)} payroll tax
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-medium text-slate-600">Credit left over</div>
              <div className="mt-1 tabular-nums text-lg font-bold text-slate-900">{usd(d.creditLeftAfterDcfsa)}</div>
              <div className="text-[11px] text-slate-600">
                The FSA covers more than the credit’s {usd(d.creditExpenseCap)} cap
              </div>
            </div>
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 p-3">
              <div className="text-[11px] font-semibold text-indigo-800">Total per year</div>
              <div className="mt-1 tabular-nums text-lg font-bold text-indigo-700">≈{usd(d.dcfsaTotal)}/yr</div>
              <div className="text-[11px] text-indigo-900">{usdSigned(DCFSA_GAIN_OVER_CREDIT)}/yr vs. the credit alone</div>
            </div>
          </div>
          <p className="mt-2.5 text-xs text-slate-700">
            The FSA limit rose from {usd(d.oldDcfsaLimit)} to {usd(d.dcfsaLimit)} for plan years starting in 2026. Most
            2027 enrollment windows closed in November, so this likely applies from plan year 2028 unless a
            qualifying life event allows a mid-year change.
          </p>
        </>
      )}
    </div>
  );
};

export const TlhSwapWidget: React.FC = () => {
  const accounts = [
    { name: 'Joint taxable', status: 'Pause VXUS reinvestment', warn: true },
    { name: "Devon's traditional IRA", status: 'Holds VXUS: pause reinvestment', warn: true },
    { name: "Maya's 401(k)", status: 'No VXUS bought (30 days)', warn: false },
    { name: "Devon's 401(k)", status: 'No VXUS bought (30 days)', warn: false },
    { name: "Maya's Roth IRA", status: 'PRT-04 buys IXUS, not VXUS', warn: false },
    { name: 'Family HSA', status: 'No VXUS bought (30 days)', warn: false },
  ];

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
        <ShieldCheck className="h-3.5 w-3.5" />
        Lot swap and wash-sale guard (6 accounts + pending proposals)
      </div>

      <div className="mt-3 flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <div className="flex-1 rounded-lg border border-rose-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold uppercase text-rose-700">Sell (specific lot)</span>
            <span className="font-mono-code text-[11px] text-slate-600">Lot #{TLH.lot}</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">VXUS</span>
            <span className="tabular-nums text-sm font-bold text-rose-700">-{usd(TLH.loss)} loss</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600 tabular-nums">
            {TLH.shares} sh · cost ${TLH.basisPerShare.toFixed(2)} → ${TLH.pricePerShare.toFixed(2)} · FTSE index
          </div>
        </div>

        <div className="flex justify-center">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600">
            <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0" />
          </div>
        </div>

        <div className="flex-1 rounded-lg border border-teal-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-bold uppercase text-teal-700">Buy similar fund</span>
            <span className="text-[11px] font-medium text-teal-700">Different index</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">IXUS</span>
            <span className="tabular-nums text-sm font-bold text-teal-700">≈{usd(TLH.proceeds)}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-600">MSCI ACWI ex-USA IMI index</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {accounts.map((acc) => (
          <div
            key={acc.name}
            className={`flex items-start gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] ${
              acc.warn ? 'border-amber-200 bg-amber-50/80 text-amber-900' : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {acc.warn ? (
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
            )}
            <div className="min-w-0">
              <div className="font-semibold text-slate-900">{acc.name}</div>
              <div>{acc.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
