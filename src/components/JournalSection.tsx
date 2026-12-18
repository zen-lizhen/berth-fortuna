import React, { useState } from 'react';
import { JournalEntry } from '../types';
import { BookOpen, CheckCircle2, CircleDot, RotateCcw, UserCheck, XCircle } from 'lucide-react';

interface JournalSectionProps {
  entries: JournalEntry[];
}

const FILTERS = ['all', 'Approved', 'Dismissed', 'Recorded'] as const;

export const JournalSection: React.FC<JournalSectionProps> = ({ entries }) => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const filtered = filter === 'all' ? entries : entries.filter((entry) => entry.decision === filter);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <BookOpen className="h-3.5 w-3.5" />
            Decision journal (simulated, this browser only)
          </div>
          <h2 className="mt-1 text-lg font-bold text-slate-900">Every decision is yours, with the reason recorded</h2>
          <p className="mt-0.5 text-xs text-slate-700">
            Approving or dismissing an alert adds an entry here, for next tax season and your professionals. Entries are
            append-only in the product; in this demo they are saved in your browser and cleared by “Reset demo”.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-9 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                filter === tab ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-slate-50 text-slate-700 hover:text-slate-900'
              }`}
            >
              {tab === 'all' ? `All (${entries.length})` : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-700">
            No entries match this filter yet. Approve or dismiss an alert to add one.
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-col gap-2 rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">
                  {entry.decision === 'Approved' ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-teal-600" />
                  ) : entry.decision === 'Dismissed' ? (
                    <XCircle className="h-4.5 w-4.5 text-slate-500" />
                  ) : entry.decision === 'Recorded' ? (
                    <CircleDot className="h-4.5 w-4.5 text-indigo-600" />
                  ) : (
                    <RotateCcw className="h-4.5 w-4.5 text-amber-600" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{entry.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        entry.decision === 'Approved'
                          ? 'bg-teal-100 text-teal-800'
                          : entry.decision === 'Recorded'
                          ? 'bg-indigo-100 text-indigo-800'
                          : entry.decision === 'Dismissed'
                          ? 'bg-slate-200 text-slate-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {entry.decision}
                    </span>
                    {entry.professionalFlag && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200">
                        <UserCheck className="h-3 w-3" />
                        Confirm with {entry.professionalFlag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">{entry.rationale}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-700">
                    <span>By {entry.actor}</span>
                    <span aria-hidden>·</span>
                    <span className="font-semibold text-teal-800">{entry.estimatedImpact}</span>
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-[11px] text-slate-700 sm:flex-col sm:items-end">
                <span className="font-mono-code rounded bg-white px-2 py-0.5 text-[11px] text-slate-700 ring-1 ring-slate-200">{entry.ref}</span>
                <span className="tabular-nums">{entry.timestamp}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
