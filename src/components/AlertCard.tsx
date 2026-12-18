import React, { useState } from 'react';
import { AgentAlert, AlertStatus } from '../types';
import { MatchSimulator } from './MatchSimulator';
import { EtfLookthroughChart } from './EtfLookthroughChart';
import { TaxCreditCompareWidget, TlhSwapWidget } from './AlertWidgets';
import {
  BookOpenCheck,
  CalendarClock,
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
  previewRate: number;
  appliedRate: number;
  onPreviewChange: (rate: number) => void;
  onApplyRate: () => void;
  onResetPreview: () => void;
  /** Shown next to the first recommendation on the page. */
  disclaimer?: React.ReactNode;
  /** Guided-tour banner shown at the top of the card when it is the current step. */
  tourBanner?: React.ReactNode;
}

const CATEGORY_STYLES = {
  benefits: { badge: 'bg-forest-50 text-forest-800 ring-forest-200', label: 'Benefits' },
  tax: { badge: 'bg-gold-50 text-gold-800 ring-gold-200', label: 'Tax' },
  portfolio: { badge: 'bg-amber-50 text-amber-900 ring-amber-200', label: 'Portfolio' },
};

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  status,
  isExpanded,
  onToggleExpand,
  onDecision,
  onReopen,
  previewRate,
  appliedRate,
  onPreviewChange,
  onApplyRate,
  onResetPreview,
  disclaimer,
  tourBanner,
}) => {
  const [rationale, setRationale] = useState('');
  const catStyle = CATEGORY_STYLES[alert.category];
  const isMatch = alert.widgetType === 'match-sim';
  const unappliedPreview = isMatch && Math.abs(previewRate - appliedRate) > 0.001;

  const handleAction = (decision: 'approved' | 'dismissed') => {
    const defaultNote =
      decision === 'approved'
        ? isMatch
          ? `Approved raising Devon's 401(k) contribution to ${appliedRate.toFixed(1)}%; CFP® review question added to the brief.`
          : `Approved ${alert.code}; professional review questions added to the brief.`
        : `Dismissed ${alert.code} for now; keep watching for changes.`;
    onDecision(alert.id, decision, rationale.trim() || defaultNote);
    setRationale('');
  };

  return (
    <article
      id={alert.id}
      className={`scroll-mt-36 rounded-2xl border bg-white transition-all ${
        tourBanner
          ? 'border-gold-400 ring-2 ring-gold-200'
          : status === 'approved'
          ? 'border-forest-300/90 shadow-xs'
          : status === 'dismissed'
          ? 'border-sand-200 opacity-80'
          : 'border-sand-200/90 shadow-xs hover:border-sand-300'
      }`}
    >
      {tourBanner}

      {/* Card header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        aria-controls={`${alert.id}-body`}
        className="flex w-full cursor-pointer flex-col gap-3 rounded-2xl p-4 text-left sm:flex-row sm:items-start sm:justify-between sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${catStyle.badge}`}>
              {catStyle.label}
            </span>
            <span className="font-mono-code text-[11px] font-semibold text-sand-700">{alert.code}</span>
            <span className="text-sand-400">·</span>
            <span className="text-[11px] text-sand-600">{alert.ruleTag}</span>

            {status === 'approved' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-700 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                <Check className="h-3 w-3" /> Approved · journaled
              </span>
            )}
            {status === 'dismissed' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sand-200 px-2.5 py-0.5 text-[11px] font-semibold text-sand-800">
                <X className="h-3 w-3" /> Dismissed
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-semibold text-sand-900 sm:text-lg">{alert.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-sand-700">{alert.subtitle}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-sand-700">
            <CalendarClock className="h-3.5 w-3.5 text-sand-500" />
            {alert.deadline}
          </p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 sm:w-56 sm:flex-col sm:items-end">
          <div className="rounded-lg border border-sand-200 bg-sand-50 px-3 py-1.5 sm:text-right">
            <div className="text-[11px] font-medium uppercase tracking-wider text-sand-600">Estimated impact</div>
            <div className="tabular-nums text-sm font-bold text-forest-800">{alert.headlineValue}</div>
          </div>
          <span className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-sand-700">
            {isExpanded ? (
              <>
                Collapse <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                Inspect &amp; decide <ChevronDown className="h-4 w-4" />
              </>
            )}
          </span>
        </div>
      </button>

      {isExpanded && (
        <div id={`${alert.id}-body`} className="space-y-5 border-t border-sand-100 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
          {disclaimer}

          {alert.widgetType === 'match-sim' && (
            <MatchSimulator
              previewRate={previewRate}
              appliedRate={appliedRate}
              onPreviewChange={onPreviewChange}
              onApply={onApplyRate}
              onResetPreview={onResetPreview}
              applyLocked={status === 'approved'}
            />
          )}
          {alert.widgetType === 'tax-credit-compare' && <TaxCreditCompareWidget />}
          {alert.widgetType === 'tlh-swap' && <TlhSwapWidget />}
          {alert.widgetType === 'etf-lookthrough' && <EtfLookthroughChart compact />}

          {/* Impact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sand-700">
              Estimated household impact{isMatch && ` (at the applied ${appliedRate.toFixed(1)}%)`}
            </h4>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {alert.impacts.map((imp) => (
                <div key={imp.dimension} className="rounded-xl border border-sand-200/90 bg-sand-50/50 p-3">
                  <div className="text-[11px] font-medium text-sand-600">{imp.dimension}</div>
                  <div
                    className={`mt-1 tabular-nums text-sm font-bold ${
                      imp.tone === 'positive' ? 'text-forest-700' : imp.tone === 'caution' ? 'text-amber-700' : 'text-sand-900'
                    }`}
                  >
                    {imp.value}
                  </div>
                  <div className="mt-1 text-xs leading-snug text-sand-700">{imp.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Evidence and action */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-sand-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sand-800">
                  <Database className="h-3.5 w-3.5 text-sand-600" />
                  Evidence (fictional ledger)
                </h4>
                <span className="font-mono-code break-all rounded bg-sand-100 px-2 py-0.5 text-[11px] text-sand-700">{alert.ledgerRef}</span>
              </div>
              <dl className="mt-3 divide-y divide-sand-100 text-sm">
                {alert.evidence.map((ev) => (
                  <div key={ev.label} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
                    <dt className="text-xs text-sand-600">{ev.label}</dt>
                    <dd>
                      <span className="tabular-nums text-xs font-semibold text-sand-900">{ev.value}</span>
                      <span className="ml-1.5 text-[11px] text-sand-600">({ev.source})</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-sand-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sand-800">
                  <ClipboardCheck className="h-3.5 w-3.5 text-forest-600" />
                  Recommended action
                </h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-sand-100 px-2 py-0.5 text-[11px] font-medium text-sand-700">
                  <Lock className="h-3 w-3" /> You approve; nothing runs automatically
                </span>
              </div>
              <p className="mt-2.5 text-sm font-semibold text-sand-900">{alert.actionTitle}</p>
              <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-sand-700">
                {alert.actionSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-forest-50 text-[11px] font-bold text-forest-700 ring-1 ring-forest-200">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Confirm with a professional */}
          <div className="rounded-xl border border-gold-200/80 bg-gold-50/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-900">
                <UserCheck className="h-4 w-4 text-gold-600" />
                Confirm with a {alert.professionalRole}
              </h4>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-gold-800 ring-1 ring-gold-200">
                Added to the professional brief
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gold-950">{alert.professionalNote}</p>
            <ul className="mt-2.5 space-y-1.5">
              {alert.professionalQuestions.map((q, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-gold-950">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Decision bar: on phones it sticks to the bottom of the screen while any part of the card is in view */}
      {isExpanded && (
          <div className="sticky bottom-0 z-20 rounded-b-2xl border-t border-sand-200 bg-white/95 px-4 py-3 shadow-[0_-4px_12px_rgba(15,23,42,0.08)] backdrop-blur-sm sm:static sm:mx-5 sm:mb-5 sm:rounded-xl sm:border sm:bg-sand-50 sm:p-4 sm:shadow-none">
            {status === 'pending' ? (
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <div className="hidden flex-1 sm:block">
                  <label htmlFor={`note-${alert.id}`} className="sr-only">
                    Optional journal note
                  </label>
                  <input
                    id={`note-${alert.id}`}
                    type="text"
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Optional note for the decision journal…"
                    className="w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-xs text-sand-900 placeholder:text-sand-500 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20"
                  />
                </div>
                {unappliedPreview && (
                  <p className="text-[11px] text-amber-900 sm:hidden">
                    Approving uses the applied {appliedRate.toFixed(1)}%, not the {previewRate.toFixed(1)}% preview.
                  </p>
                )}
                <div className="flex shrink-0 items-center gap-2">
                  <span className="mr-auto font-mono-code text-[11px] font-semibold text-sand-700 sm:hidden">{alert.code}</span>
                  <button
                    type="button"
                    onClick={() => handleAction('dismissed')}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-sand-300 bg-white px-4 py-2 text-sm font-semibold text-sand-800 transition hover:bg-sand-100 sm:min-h-9 sm:text-xs"
                  >
                    <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction('approved')}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-forest-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-forest-800 sm:min-h-9 sm:text-xs"
                  >
                    <BookOpenCheck className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    {isMatch ? `Approve ${appliedRate.toFixed(1)}%` : 'Approve'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
                <div className="text-xs text-sand-800">
                  {status === 'approved' ? (
                    <span>
                      <strong className="text-forest-800">Approved and journaled.</strong> Nothing was changed at a bank, broker
                      or employer; you carry out the steps above yourself.
                    </span>
                  ) : (
                    <span>
                      <strong className="text-sand-900">Dismissed and journaled.</strong> Fortuna keeps watching for changes.
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onReopen(alert.id)}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-sand-300 bg-white px-3 py-1.5 text-xs font-medium text-sand-800 hover:bg-sand-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reopen
                </button>
              </div>
            )}
          </div>
      )}
    </article>
  );
};
