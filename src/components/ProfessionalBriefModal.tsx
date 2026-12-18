import React, { useEffect, useRef, useState } from 'react';
import { AgentAlert, AlertStatus } from '../types';
import { HOUSEHOLD, SAFE_HARBOR, SNAPSHOT, usd } from '../lib/model';
import { Check, Copy, Download, FileText, UserCheck, X } from 'lucide-react';

export const DISCLAIMER_TEXT =
  'Educational demo with a fictional household. Not tax, legal or investment advice. Confirm every item with a CPA or CFP® professional before acting.';

interface ProfessionalBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AgentAlert[];
  statuses: Record<string, AlertStatus>;
  appliedRate: number;
}

const STATUS_LABEL: Record<AlertStatus, string> = {
  approved: 'Approved by household, ready to confirm',
  pending: 'Awaiting household decision',
  dismissed: 'Dismissed',
};

export function buildBriefMarkdown(
  alerts: AgentAlert[],
  statuses: Record<string, AlertStatus>,
  appliedRate: number
): string {
  const items = alerts.filter((a) => statuses[a.id] !== 'dismissed');
  const lines = [
    `# Groundwork: brief for your CPA / CFP® professional`,
    '',
    `> ${DISCLAIMER_TEXT}`,
    '',
    `- **Household:** ${HOUSEHOLD.names} (${HOUSEHOLD.filingStatus}, ${HOUSEHOLD.location})`,
    `- **Tax year:** ${HOUSEHOLD.taxYear} · **${SNAPSHOT.label}**`,
    `- **Ledger:** ${HOUSEHOLD.ledgerVersion} · **Rules:** ${HOUSEHOLD.rulesVersion}`,
    `- **Devon's 401(k) rate in this plan:** ${appliedRate.toFixed(1)}%`,
    `- No accounts were changed. Every item waits for professional confirmation.`,
    '',
  ];

  items.forEach((a) => {
    lines.push(`## ${a.code} · ${a.title}`);
    lines.push(`- **Status:** ${STATUS_LABEL[statuses[a.id]]}`);
    lines.push(`- **Confirm with:** ${a.professionalRole}`);
    lines.push(`- **Estimated impact:** ${a.headlineValue}`);
    lines.push(`- **Deadline:** ${a.deadline}`);
    lines.push(`- **Evidence:** \`${a.ledgerRef}\` (${a.ruleTag})`);
    a.evidence.forEach((e) => lines.push(`  - ${e.label}: ${e.value} (${e.source})`));
    lines.push(`- **Proposed action:** ${a.actionTitle}`);
    a.actionSteps.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
    lines.push(`- **Context:** ${a.professionalNote}`);
    lines.push(`- **Questions:**`);
    a.professionalQuestions.forEach((q) => lines.push(`  - ${q}`));
    lines.push('');
  });

  lines.push(`## Checklist item · Withholding safe harbor`);
  lines.push(
    `- Withholding projects to ${SAFE_HARBOR.projectedPct}% of 2025 tax (${usd(SAFE_HARBOR.projectedWithholding)}); the 110% safe harbor is ${usd(SAFE_HARBOR.required)}. Top up about ${usd(SAFE_HARBOR.shortfall)} via final-paycheck withholding or a Q4 estimate by ${SAFE_HARBOR.q4Due}.`
  );
  lines.push('');
  const dismissed = alerts.filter((a) => statuses[a.id] === 'dismissed');
  if (dismissed.length) {
    lines.push(`_Dismissed by household: ${dismissed.map((a) => a.code).join(', ')}_`);
  }
  return lines.join('\n');
}

export const ProfessionalBriefModal: React.FC<ProfessionalBriefModalProps> = ({
  isOpen,
  onClose,
  alerts,
  statuses,
  appliedRate,
}) => {
  const [copied, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle');
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeItems = alerts.filter((a) => statuses[a.id] !== 'dismissed');
  const markdown = () => buildBriefMarkdown(alerts, statuses, appliedRate);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown());
      setCopied('copied');
    } catch {
      setCopied('failed');
    }
    setTimeout(() => setCopied('idle'), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([markdown()], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'groundwork-professional-brief.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 sm:flex">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h2 id="brief-modal-title" className="text-base font-bold text-slate-900">
                Brief for your CPA / CFP® professional
              </h2>
              <p className="text-xs text-slate-700">Built from the evidence and your decisions. Export it as Markdown.</p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close brief"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-4 sm:p-5">
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">{DISCLAIMER_TEXT}</p>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800">
            <div className="flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-slate-900">Household:</strong> {HOUSEHOLD.names} (married filing jointly, {HOUSEHOLD.location})
              </span>
              <span>
                <strong className="text-slate-900">Devon’s 401(k) in plan:</strong> {appliedRate.toFixed(1)}%
              </span>
              <span>
                <strong className="text-slate-900">Rules:</strong> {HOUSEHOLD.rulesVersion}
              </span>
            </div>
          </div>

          {activeItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-700">All alerts are dismissed. Reopen one to include it in the brief.</p>
          ) : (
            activeItems.map((alert) => {
              const isApproved = statuses[alert.id] === 'approved';
              return (
                <div key={alert.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-mono-code rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">{alert.code}</span>
                      <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800">
                        <UserCheck className="h-3 w-3" /> {alert.professionalRole}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isApproved ? 'bg-teal-100 text-teal-800' : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isApproved ? 'Approved' : 'Awaiting decision'}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-teal-800">{alert.headlineValue}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{alert.professionalNote}</p>
                  <ul className="mt-2.5 space-y-1 text-xs text-slate-900">
                    {alert.professionalQuestions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-semibold text-indigo-700">Q{i + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <span className="text-xs text-slate-700" role="status">
            {copied === 'copied' ? 'Copied to clipboard.' : copied === 'failed' ? 'Copy failed: use Download instead.' : 'Fictional household data only.'}
          </span>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 sm:min-h-9"
            >
              {copied === 'copied' ? <Check className="h-3.5 w-3.5 text-teal-600" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Markdown
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 sm:min-h-9"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
