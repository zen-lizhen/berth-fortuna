import React, { useState } from 'react';
import { AgentAlert, AlertStatus } from '../types';
import { MatchSimulator } from './MatchSimulator';
import { EtfLookthroughChart } from './EtfLookthroughChart';
import { TaxCreditCompareWidget, TlhSwapWidget } from './AlertWidgets';
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Database,
  Lock,
  RotateCcw,
  UserCheck,
  X,
} from 'lucide-react';

interface AlertCardProps {
  alert: AgentAlert;
  status: AlertStatus;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onDecision: (alertId: string, decision: 'approved' | 'dismissed', rationale: string) => void;
  onReopen: (alertId: string) => void;
  devonRatePct: number;
  onDevonRateChange: (rate: number) => void;
}

const CATEGORY_STYLES = {
  benefits: {
    badge: 'bg-teal-50 text-teal-800 ring-teal-200',
    label: 'Benefits',
  },
  tax: {
    badge: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
    label: 'Tax',
  },
  portfolio: {
    badge: 'bg-amber-50 text-amber-900 ring-amber-200',
    label: 'Portfolio',
  },
};

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  status,
  isExpanded,
  onToggleExpand,
  onDecision,
  onReopen,
  devonRatePct,
  onDevonRateChange,
}) => {
  const [rationale, setRationale] = useState('');
  const catStyle = CATEGORY_STYLES[alert.category];

  const handleAction = (decision: 'approved' | 'dismissed') => {
    const defaultNote =
      decision === 'approved'
        ? alert.id === 'alert-401k-match'
          ? `Approved raising Devon's 401(k) election to ${devonRatePct.toFixed(1)}% and staging CFP review note.`
          : `Approved recommended action (${alert.code}) and added professional verification note to brief.`
        : `Dismissed ${alert.code} for now; keep monitoring in next ledger sync.`;
    onDecision(alert.id, decision, rationale.trim() || defaultNote);
    setRationale('');
  };

  return (
    <article
      id={alert.id}
      className={`scroll-mt-24 overflow-hidden rounded-2xl border bg-white transition-all ${
        status === 'approved'
          ? 'border-teal-300/90 shadow-xs'
          : status === 'dismissed'
          ? 'border-slate-200 opacity-75'
          : 'border-slate-200/90 shadow-xs hover:border-slate-300'
      }`}
    >
      {/* Card Header */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleExpand();
          }
        }}
        className="flex cursor-pointer flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${catStyle.badge}`}
            >
              {catStyle.label}
            </span>
            <span className="font-mono-code text-[11px] font-medium text-slate-500">
              {alert.code}
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-[11px] text-slate-500">{alert.ruleTag}</span>

            {status === 'approved' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <Check className="h-3 w-3" /> Approved & Journaled
              </span>
            )}
            {status === 'dismissed' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                <X className="h-3 w-3" /> Dismissed
              </span>
            )}
            {status === 'pending' && alert.severity === 'high' && (
              <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                High Priority
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-semibold text-slate-900 sm:text-lg">
            {alert.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{alert.subtitle}</p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right">
            <div className="text-[10px] font-medium uppercase tracking-wider text-slate-500">
              Est. Impact
            </div>
            <div className="tabular-nums text-sm font-bold text-teal-800">
              {alert.headlineValue}
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800">
            {isExpanded ? (
              <>
                Collapse <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Inspect & Decide <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </div>
      </div>

      {/* Expanded Inspection Body */}
      {isExpanded && (
        <div className="border-t border-slate-100 px-4 pb-5 pt-4 sm:px-5 space-y-5">
          {/* Interactive Domain Module */}
          {alert.widgetType === 'match-sim' && (
            <MatchSimulator ratePct={devonRatePct} onRateChange={onDevonRateChange} />
          )}
          {alert.widgetType === 'tax-credit-compare' && <TaxCreditCompareWidget />}
          {alert.widgetType === 'tlh-swap' && <TlhSwapWidget />}
          {alert.widgetType === 'etf-lookthrough' && <EtfLookthroughChart compact />}

          {/* 4-Dimension Estimated Impact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estimated Household Impact
            </h4>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {alert.impacts.map((imp) => (
                <div
                  key={imp.dimension}
                  className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3"
                >
                  <div className="text-[11px] font-medium text-slate-500">{imp.dimension}</div>
                  <div
                    className={`mt-1 tabular-nums text-sm font-bold ${
                      imp.tone === 'positive'
                        ? 'text-teal-700'
                        : imp.tone === 'caution'
                        ? 'text-amber-700'
                        : 'text-slate-900'
                    }`}
                  >
                    {imp.value}
                  </div>
                  <div className="mt-1 text-[11px] leading-snug text-slate-600">{imp.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Evidence & Recommended Action (2-column) */}
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Evidence */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <Database className="h-3.5 w-3.5 text-slate-500" />
                  Verified Evidence
                </h4>
                <span className="font-mono-code rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">
                  {alert.ledgerRef}
                </span>
              </div>
              <dl className="mt-3 divide-y divide-slate-100 text-sm">
                {alert.evidence.map((ev) => (
                  <div
                    key={ev.label}
                    className="flex flex-col justify-between gap-0.5 py-2 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline"
                  >
                    <dt className="text-xs text-slate-500">{ev.label}</dt>
                    <dd className="text-right">
                      <span className="tabular-nums text-xs font-semibold text-slate-900">
                        {ev.value}
                      </span>
                      <span className="ml-1.5 text-[10px] text-slate-400">({ev.source})</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Recommended Action */}
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <ClipboardCheck className="h-3.5 w-3.5 text-teal-600" />
                  Recommended Action
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  <Lock className="h-2.5 w-2.5" /> Approval-gated
                </span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-slate-900">{alert.actionTitle}</p>
              <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-600">
                {alert.actionSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-50 text-[10px] font-bold text-teal-700 ring-1 ring-teal-200">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Confirm with Professional (Pre-CPA / Pre-CFP) */}
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-900">
                <UserCheck className="h-4 w-4 text-indigo-600" />
                Confirm with Professional · {alert.professionalRole}
              </h4>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200">
                Auto-staged in CPA / CFP Brief
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-indigo-950/90">
              {alert.professionalNote}
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {alert.professionalQuestions.map((q, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-indigo-900/90"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Approval / Dismissal & Journal Commit Bar */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4">
            {status === 'pending' ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <label htmlFor={`note-${alert.id}`} className="sr-only">
                    Optional journal note
                  </label>
                  <input
                    id={`note-${alert.id}`}
                    type="text"
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Add optional rationale for your mifo Decision Journal..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                  />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction('dismissed')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <X className="h-3.5 w-3.5" />
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('approved')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-teal-800"
                  >
                    <BookOpenCheck className="h-3.5 w-3.5" />
                    Approve & Journal
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                <div className="text-xs text-slate-700">
                  {status === 'approved' ? (
                    <span>
                      <strong className="text-teal-800">Approved & recorded in mifo journal.</strong>{' '}
                      No automated bank/brokerage write was executed—follow the checklist above or send your CPA/CFP Brief.
                    </span>
                  ) : (
                    <span>
                      <strong className="text-slate-800">Dismissed & logged in journal.</strong>{' '}
                      PreAdvisor will keep watching for material changes.
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onReopen(alert.id)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reopen Alert
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </article>
  );
};
