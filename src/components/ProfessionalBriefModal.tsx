import React, { useState } from 'react';
import { AgentAlert, AlertStatus } from '../types';
import { HOUSEHOLD_PROFILE } from '../data/householdData';
import { Check, Copy, FileText, UserCheck, X } from 'lucide-react';

interface ProfessionalBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AgentAlert[];
  statuses: Record<string, AlertStatus>;
}

export const ProfessionalBriefModal: React.FC<ProfessionalBriefModalProps> = ({
  isOpen,
  onClose,
  alerts,
  statuses,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeItems = alerts.filter((a) => statuses[a.id] !== 'dismissed');

  const generateMarkdown = () => {
    const lines = [
      `# PreAdvisor — CPA / CFP Review Brief`,
      `**Household:** ${HOUSEHOLD_PROFILE.names} (${HOUSEHOLD_PROFILE.filingStatus}, ${HOUSEHOLD_PROFILE.location})`,
      `**Tax Year:** ${HOUSEHOLD_PROFILE.taxYear} | **Ledger:** ${HOUSEHOLD_PROFILE.ledgerVersion} | **Rules:** ${HOUSEHOLD_PROFILE.rulesVersion}`,
      `**Note:** Prepared by PreAdvisor (pre-CPA / pre-CFP specialist agent). No accounts modified automatically; all items await professional confirmation.`,
      '',
    ];

    activeItems.forEach((a) => {
      const st = statuses[a.id] === 'approved' ? 'USER APPROVED — READY TO CONFIRM' : 'PENDING USER APPROVAL';
      lines.push(`## [${a.code}] ${a.title} (${a.professionalRole})`);
      lines.push(`- **Status:** ${st}`);
      lines.push(`- **Estimated Impact:** ${a.headlineValue}`);
      lines.push(`- **Ledger Evidence:** \`${a.ledgerRef}\` (${a.ruleTag})`);
      lines.push(`- **Context:** ${a.professionalNote}`);
      lines.push(`- **Questions for ${a.professionalRole}:**`);
      a.professionalQuestions.forEach((q) => lines.push(`  - ${q}`));
      lines.push('');
    });

    return lines.join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateMarkdown());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="brief-modal-title" className="text-base font-bold text-slate-900">
                Ready-for-Professionals Brief (CPA / CFP)
              </h2>
              <p className="text-xs text-slate-500">
                Structured agenda generated from PreAdvisor evidence & user approvals
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close brief"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-slate-900">Household:</strong> {HOUSEHOLD_PROFILE.names} (MFJ,{' '}
                {HOUSEHOLD_PROFILE.location})
              </span>
              <span>
                <strong className="text-slate-900">Ruleset:</strong> {HOUSEHOLD_PROFILE.rulesVersion}
              </span>
            </div>
          </div>

          {activeItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              All alerts are currently dismissed. Reopen an alert to include it in the brief.
            </p>
          ) : (
            activeItems.map((alert) => {
              const isApproved = statuses[alert.id] === 'approved';
              return (
                <div
                  key={alert.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                        {alert.code}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                        <UserCheck className="h-3 w-3" /> {alert.professionalRole}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isApproved
                            ? 'bg-teal-100 text-teal-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isApproved ? 'User Approved' : 'Pending Review'}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {alert.professionalNote}
                  </p>
                  <ul className="mt-2.5 space-y-1 text-xs text-slate-800">
                    {alert.professionalQuestions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-semibold text-indigo-600">Q{i + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-xs text-slate-500">
            Fictional household data only · Safe to export as Markdown
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Markdown Brief' : 'Copy Markdown for CPA / CFP'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
