import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { buildAlerts, INITIAL_CHECKLIST, INITIAL_JOURNAL } from './data/householdData';
import { AgentAlert, AlertCategory, AlertStatus, JournalEntry } from './types';
import { AlertCard } from './components/AlertCard';
import { EtfLookthroughChart } from './components/EtfLookthroughChart';
import { ArchitecturePanel, ArchitectureStrip } from './components/ArchitecturePanel';
import { JournalSection } from './components/JournalSection';
import { ProfessionalBriefModal } from './components/ProfessionalBriefModal';
import {
  CASH_MONTHS_NOW,
  CASH_TARGET,
  COMBINED_INCOME,
  EXPOSURE_NOW,
  EXPOSURE_PHASE2,
  HOUSEHOLD,
  LICENSE_URL,
  MARGINAL_INCOME_TAX,
  PLAN_401K,
  POLICY,
  PORTFOLIO_TOTAL,
  REPO_URL,
  RETIREMENT_NOW,
  SNAPSHOT,
  householdRetirement,
  pct1,
  simulateDevon401k,
  usd,
} from './lib/model';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Flag,
  Info,
  Layers,
  LayoutDashboard,
  Play,
  RotateCcw,
  Sprout,
  Target,
  X,
} from 'lucide-react';

type ActiveTab = 'dashboard' | 'xray' | 'journal' | 'architecture';

const STORAGE_KEY = 'groundwork-demo-v1';
const DEFAULT_RATE = PLAN_401K.recommendedPct;

const INITIAL_STATUSES: Record<string, AlertStatus> = {
  'alert-tlh-vxus': 'pending',
  'alert-401k-match': 'pending',
  'alert-tax-credit': 'pending',
  'alert-etf-concentration': 'pending',
};

interface SavedState {
  statuses: Record<string, AlertStatus>;
  appliedRate: number;
  journal: JournalEntry[];
}

function loadSaved(): SavedState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Partial<SavedState>;
    if (typeof s.appliedRate !== 'number' || !Array.isArray(s.journal) || typeof s.statuses !== 'object' || !s.statuses) {
      return null;
    }
    const appliedRate = Math.min(PLAN_401K.maxPct, Math.max(PLAN_401K.devonCurrentPct, s.appliedRate));
    const statuses = { ...INITIAL_STATUSES };
    Object.keys(statuses).forEach((k) => {
      const v = (s.statuses as Record<string, unknown>)[k];
      if (v === 'pending' || v === 'approved' || v === 'dismissed') statuses[k] = v;
    });
    return { statuses, appliedRate, journal: s.journal };
  } catch {
    return null;
  }
}

function nowStamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function nextRef(journal: JournalEntry[]): string {
  const n = journal.reduce((m, e) => Math.max(m, parseInt(e.ref.replace(/\D/g, ''), 10) || 0), 0) + 1;
  return `entry ${String(n).padStart(3, '0')}`;
}

const STATUS_CHIP: Record<AlertStatus, { label: string; className: string }> = {
  pending: { label: 'Awaiting decision', className: 'bg-amber-50 text-amber-900 ring-amber-200' },
  approved: { label: 'Approved', className: 'bg-teal-50 text-teal-800 ring-teal-200' },
  dismissed: { label: 'Dismissed', className: 'bg-slate-100 text-slate-800 ring-slate-200' },
};

const Disclaimer: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <p
    role="note"
    className={`flex items-start gap-2 rounded-lg bg-amber-50 text-amber-950 ring-1 ring-amber-200 ${
      compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm'
    }`}
  >
    <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
    <span>
      <strong>Educational, not advice.</strong> Fictional household; not tax, legal or investment advice. Confirm every
      item with a CPA or CFP® professional before acting.
    </span>
  </p>
);

export type { ActiveTab };

export const TAB_HASH: Record<ActiveTab, string> = {
  dashboard: '#/numbers',
  xray: '#/numbers/look-through',
  journal: '#/numbers/journal',
  architecture: '#/architecture',
};

export function App({ tab = 'dashboard' }: { tab?: ActiveTab }) {
  const [saved] = useState(loadSaved);
  const [activeTab, setActiveTabState] = useState<ActiveTab>(tab);
  useEffect(() => setActiveTabState(tab), [tab]);
  const setActiveTab = useCallback((next: ActiveTab) => {
    setActiveTabState(next);
    if (window.location.hash !== TAB_HASH[next]) window.location.hash = TAB_HASH[next];
  }, []);
  const [alertStatuses, setAlertStatuses] = useState<Record<string, AlertStatus>>(saved?.statuses ?? INITIAL_STATUSES);
  const [appliedRate, setAppliedRate] = useState<number>(saved?.appliedRate ?? DEFAULT_RATE);
  const [previewRate, setPreviewRate] = useState<number>(saved?.appliedRate ?? DEFAULT_RATE);
  const [journal, setJournal] = useState<JournalEntry[]>(saved?.journal ?? INITIAL_JOURNAL);
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({});
  const [alertFilter, setAlertFilter] = useState<'all' | AlertCategory>('all');
  const [briefOpen, setBriefOpen] = useState(false);
  const [tourIndex, setTourIndex] = useState<number | null>(null);
  const closeBrief = useCallback(() => setBriefOpen(false), []);

  useEffect(() => {
    try {
      const state: SavedState = { statuses: alertStatuses, appliedRate, journal };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: the demo still works for this visit */
    }
  }, [alertStatuses, appliedRate, journal]);

  // Everything outside the simulator reads the APPLIED rate, never the preview.
  const alerts = useMemo(
    () => [...buildAlerts(appliedRate)].sort((a, b) => a.tourOrder - b.tourOrder),
    [appliedRate]
  );
  const appliedSim = useMemo(() => simulateDevon401k(appliedRate), [appliedRate]);

  const counts = {
    pending: alerts.filter((a) => alertStatuses[a.id] === 'pending').length,
    approved: alerts.filter((a) => alertStatuses[a.id] === 'approved').length,
    dismissed: alerts.filter((a) => alertStatuses[a.id] === 'dismissed').length,
  };
  const briefCount = alerts.length - counts.dismissed;

  // Goals
  const benApproved = alertStatuses['alert-401k-match'] === 'approved';
  const etfApproved = alertStatuses['alert-etf-concentration'] === 'approved';
  const retireTarget = householdRetirement(PLAN_401K.matchCapPct);
  const retirePlanned = householdRetirement(appliedRate);
  const retireNowPct = Math.min(100, (RETIREMENT_NOW / retireTarget) * 100);
  const retirePlannedPct = Math.min(100, (retirePlanned / retireTarget) * 100);
  const reservePct = Math.min(100, (HOUSEHOLD.liquidCash / CASH_TARGET) * 100);
  const nvdaNow = EXPOSURE_NOW.issuers.NVDA.pct;
  const nvdaPlanned = EXPOSURE_PHASE2.issuers.NVDA.pct;

  const focusAlert = (alertId: string, collapseOthers = false) => {
    setActiveTab('dashboard');
    setAlertFilter('all');
    setExpandedAlerts((prev) => (collapseOthers ? { [alertId]: true } : { ...prev, [alertId]: true }));
    window.setTimeout(() => {
      document.getElementById(alertId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const goToTourStep = (i: number) => {
    setTourIndex(i);
    focusAlert(alerts[i].id, true);
  };

  const finishTour = () => {
    setTourIndex(null);
    setBriefOpen(true);
  };

  const handleDecision = (alertId: string, decision: 'approved' | 'dismissed', rationale: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;
    setAlertStatuses((prev) => ({ ...prev, [alertId]: decision }));
    setJournal((prev) => [
      {
        id: `jrn-${Date.now()}`,
        timestamp: nowStamp(),
        ref: nextRef(prev),
        category: alert.category,
        title: `${alert.code}: ${alert.title}`,
        decision: decision === 'approved' ? 'Approved' : 'Dismissed',
        estimatedImpact: alert.headlineValue,
        actor: 'Demo user',
        rationale,
        professionalFlag: decision === 'approved' ? alert.professionalRole : undefined,
        alertId,
      },
      ...prev,
    ]);
  };

  const handleReopen = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;
    setAlertStatuses((prev) => ({ ...prev, [alertId]: 'pending' }));
    setJournal((prev) => [
      {
        id: `jrn-${Date.now()}`,
        timestamp: nowStamp(),
        ref: nextRef(prev),
        category: alert.category,
        title: `${alert.code}: ${alert.title}`,
        decision: 'Reopened',
        estimatedImpact: alert.headlineValue,
        actor: 'Demo user',
        rationale: 'Reopened for another look.',
        alertId,
      },
      ...prev,
    ]);
  };

  const handleResetDemo = () => {
    setAlertStatuses(INITIAL_STATUSES);
    setAppliedRate(DEFAULT_RATE);
    setPreviewRate(DEFAULT_RATE);
    setJournal(INITIAL_JOURNAL);
    setAlertFilter('all');
    setExpandedAlerts({});
    setTourIndex(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleAlerts = alertFilter === 'all' ? alerts : alerts.filter((a) => a.category === alertFilter);

  const pillars: { key: AlertCategory; title: string; accent: string }[] = [
    { key: 'benefits', title: 'Benefits & payroll', accent: 'text-teal-800' },
    { key: 'tax', title: 'Tax', accent: 'text-indigo-800' },
    { key: 'portfolio', title: 'Portfolio & risk', accent: 'text-amber-900' },
  ];

  const renderTourBanner = (alert: AgentAlert) => {
    if (tourIndex === null || alerts[tourIndex]?.id !== alert.id) return undefined;
    const isLast = tourIndex === alerts.length - 1;
    const next = alerts[tourIndex + 1];
    return (
      <div className="flex flex-col gap-2.5 rounded-t-2xl border-b border-indigo-200 bg-indigo-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="min-w-0 text-xs text-indigo-950">
          <div className="font-bold uppercase tracking-wider text-indigo-800">
            Guided tour · step {tourIndex + 1} of {alerts.length}
          </div>
          <p className="mt-0.5">{alert.tourHint}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {tourIndex > 0 && (
            <button
              type="button"
              onClick={() => goToTourStep(tourIndex - 1)}
              aria-label="Previous tour step"
              className="inline-flex min-h-10 items-center rounded-lg border border-indigo-300 bg-white px-2.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => (isLast ? finishTour() : goToTourStep(tourIndex + 1))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-700 px-3.5 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            {isLast ? (
              <>
                <Flag className="h-4 w-4" /> Finish: open the brief
              </>
            ) : (
              <>
                Next: {next.code} <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTourIndex(null)}
            aria-label="End tour"
            className="inline-flex min-h-10 items-center rounded-lg px-2 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F6F7F9] text-slate-900">
      {/* Demo disclosure */}
      <div className="bg-slate-900 px-4 py-1.5 text-center text-[11px] font-medium text-slate-100 sm:text-xs">
        <span className="font-semibold text-teal-300">Public demo</span>
        <span className="text-slate-400"> · </span>
        Fictional household
        <span className="hidden sm:inline"> ({HOUSEHOLD.names})</span>
        <span className="text-slate-400"> · </span>
        No login, no bank connections
        <span className="hidden sm:inline">
          <span className="text-slate-400"> · </span>Not financial advice
        </span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-2.5 sm:px-6">
          <a href="#/" className="flex min-w-0 items-center gap-2.5" aria-label="Groundwork: back to the film">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
              <Sprout className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-serif-editorial text-xl font-semibold leading-tight tracking-tight text-slate-900">Groundwork</div>
              <p className="hidden text-[11px] text-slate-600 sm:block">Household finance specialist agent</p>
            </div>
          </a>

          <nav aria-label="Sections" className="order-3 grid w-full grid-cols-4 gap-1 lg:order-2 lg:flex lg:w-auto">
            {(
              [
                { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
                { id: 'xray', label: 'Look-through', icon: Layers },
                { id: 'journal', label: `Journal (${journal.length})`, icon: BookOpen },
                { id: 'architecture', label: 'Architecture', icon: Cpu },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:px-3 sm:text-xs lg:min-h-9 ${
                    isActive ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="order-2 flex items-center gap-2 lg:order-3">
            <a
              href="#/"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-teal-700 px-3 text-xs font-semibold text-white transition hover:bg-teal-800"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Film</span>
            </a>
            <button
              type="button"
              onClick={() => setBriefOpen(true)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-50 px-3 text-xs font-semibold text-indigo-900 ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-100"
            >
              <FileText className="h-4 w-4" />
              <span className="sm:hidden">Brief</span>
              <span className="hidden sm:inline">CPA / CFP® brief</span>
              <span className="rounded-full bg-indigo-700 px-1.5 text-[11px] text-white tabular-nums">{briefCount}</span>
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              aria-label="Reset demo"
              className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline lg:hidden xl:inline">Reset demo</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-7">
            {/* Hero + guided path */}
            <section className="grid gap-4 lg:grid-cols-12" aria-labelledby="hero-title">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
                <h1 id="hero-title" className="font-serif-editorial text-[1.6rem] font-semibold leading-tight text-slate-900 sm:text-4xl">
                  A financial specialist agent that keeps your household’s tax, portfolio and benefits setup optimized,
                  before you see your CPA or CFP® professional.
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                  Groundwork checks continuously, shows its evidence and trade-offs, waits for your approval, and hands your
                  professionals a brief to confirm.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => goToTourStep(0)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                  >
                    <Play className="h-4 w-4" />
                    Start the guided tour
                  </button>
                  <span className="text-xs text-slate-700">4 alerts, ordered by deadline, then the brief.</span>
                </div>
                <p className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Scope:</strong> v1 covers US households only (federal and state rules;
                  this demo uses Colorado). <strong className="text-slate-900">Next:</strong> rule packs for other countries,
                  starting with US families living in the UAE.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">Guided path</h2>
                  <span className="text-xs text-slate-600">{SNAPSHOT.label}</span>
                </div>
                <ol className="mt-3 space-y-2">
                  {alerts.map((a, i) => {
                    const st = alertStatuses[a.id];
                    const active = tourIndex === i;
                    return (
                      <li key={a.id}>
                        <button
                          type="button"
                          onClick={() => goToTourStep(i)}
                          className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                            active ? 'border-indigo-400 bg-indigo-50/60' : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              st === 'approved'
                                ? 'bg-teal-700 text-white'
                                : st === 'dismissed'
                                ? 'bg-slate-300 text-slate-800'
                                : 'bg-slate-900 text-white'
                            }`}
                          >
                            {st === 'approved' ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-700">
                              <span className="font-mono-code font-semibold text-slate-900">{a.code}</span>
                              <span>{a.deadline}</span>
                            </span>
                            <span className="mt-0.5 block text-sm font-semibold leading-snug text-slate-900">{a.plainTitle}</span>
                            <span className="mt-0.5 block text-xs font-semibold text-teal-800">{a.headlineValue}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* Architecture, near the top */}
            <ArchitectureStrip onOpenDetails={() => setActiveTab('architecture')} />

            {/* Household summary + per-alert figures */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6" aria-labelledby="household-title">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-700">
                    {SNAPSHOT.label} · {HOUSEHOLD.ledgerVersion} · {HOUSEHOLD.rulesVersion}
                  </div>
                  <h2 id="household-title" className="mt-1 font-serif-editorial text-2xl font-semibold text-slate-900">
                    {HOUSEHOLD.names}: household setup review
                  </h2>
                  <p className="mt-1 text-xs text-slate-700 sm:text-sm">
                    Married filing jointly · {HOUSEHOLD.location} · Combined pay{' '}
                    <span className="font-semibold tabular-nums text-slate-900">{usd(COMBINED_INCOME)}</span> · Marginal income-tax rate{' '}
                    <span className="font-semibold tabular-nums text-slate-900">{(MARGINAL_INCOME_TAX * 100).toFixed(1)}%</span> ·
                    Portfolio <span className="font-semibold tabular-nums text-slate-900">{usd(PORTFOLIO_TOTAL)}</span>
                  </p>
                </div>
                <div className="text-xs text-slate-700">
                  <strong className="text-slate-900">{counts.pending}</strong> awaiting ·{' '}
                  <strong className="text-slate-900">{counts.approved}</strong> approved ·{' '}
                  <strong className="text-slate-900">{counts.dismissed}</strong> dismissed
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {alerts.map((a) => {
                  const chip = STATUS_CHIP[alertStatuses[a.id]];
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => focusAlert(a.id)}
                      className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-left transition hover:border-teal-300"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">{a.valueKind}</span>
                        <span className="font-mono-code text-[11px] font-semibold text-slate-800">{a.code}</span>
                      </div>
                      <div className="mt-1.5 text-base font-bold leading-snug text-slate-900 tabular-nums">{a.headlineValue}</div>
                      <span className={`mt-2 inline-flex self-start rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${chip.className}`}>
                        {chip.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-slate-700">
                These figures are different kinds of money (recurring, one-time, deferred, risk), so they are not added into
                one total. Each is computed once and reused in the alert, the brief and the journal.
              </p>
            </section>

            {/* Goals */}
            <section aria-labelledby="goals-title">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5">
                <h2 id="goals-title" className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-800">
                  <Target className="h-4 w-4 text-teal-700" />
                  Household goals
                </h2>
                <span className="text-xs text-slate-700">Change only when you approve or apply; previews never move them</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">Retirement savings per year</span>
                    <span className="font-bold tabular-nums text-teal-800">{Math.round(retireNowPct)}%</span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900">
                    {usd(RETIREMENT_NOW)}
                    <span className="text-xs font-normal text-slate-700"> / {usd(retireTarget)} with full match</span>
                  </div>
                  <div className="relative mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    {benApproved && (
                      <div className="absolute inset-y-0 left-0 rounded-full bg-teal-200" style={{ width: `${retirePlannedPct}%` }} />
                    )}
                    <div className="absolute inset-y-0 left-0 rounded-full bg-teal-600" style={{ width: `${retireNowPct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    {benApproved
                      ? `Planned: ${usd(retirePlanned)}/yr at ${appliedRate.toFixed(1)}% from Devon’s next paycheck (BEN-01 approved)`
                      : `Both spouses, employee + employer. Devon’s 3.5% leaves ${usd(simulateDevon401k(PLAN_401K.matchCapPct).deltaMatch)}/yr of match uncollected (BEN-01).`}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">Emergency cash</span>
                    <span className="font-bold tabular-nums text-indigo-800">{Math.round(reservePct)}%</span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900">
                    {CASH_MONTHS_NOW.toFixed(1)} months
                    <span className="text-xs font-normal text-slate-700">
                      {' '}
                      ({usd(HOUSEHOLD.liquidCash)} / {usd(CASH_TARGET)})
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${reservePct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    In 12 months at the applied {appliedRate.toFixed(1)}% 401(k):{' '}
                    <strong className="text-slate-900">{appliedSim.reserve12MoMonths.toFixed(1)} months</strong>
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">Decisions made</span>
                    <span className="font-bold tabular-nums text-teal-800">
                      {counts.approved + counts.dismissed} of {alerts.length}
                    </span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900">
                    {counts.approved} approved
                    <span className="text-xs font-normal text-slate-700"> · {counts.dismissed} dismissed</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                      style={{ width: `${((counts.approved + counts.dismissed) / alerts.length) * 100}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-700">Approved means planned, not done: you carry out each step yourself.</p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">Single-company cap</span>
                    <span className={`font-bold ${etfApproved ? 'text-amber-800' : 'text-rose-700'}`}>
                      {etfApproved ? 'Plan approved' : 'Over cap'}
                    </span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-900">
                    NVDA {pct1(nvdaNow)}
                    <span className="text-xs font-normal text-slate-700"> vs {pct1(POLICY.singleIssuerCapPct)} cap</span>
                  </div>
                  <div className="relative mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-rose-500" style={{ width: `${Math.min(100, (nvdaNow / 12) * 100)}%` }} />
                    <div className="absolute inset-y-0 w-0.5 bg-slate-900" style={{ left: `${(POLICY.singleIssuerCapPct / 12) * 100}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-slate-700">
                    {etfApproved
                      ? `Planned: ${pct1(nvdaPlanned)} after both phases of PRT-04. Not done yet.`
                      : 'Counting NVDA inside VTI, QQQ and VGT, not just the stock itself (PRT-04).'}
                  </p>
                </div>
              </div>
            </section>

            {/* Alerts */}
            <section aria-labelledby="alerts-title">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 id="alerts-title" className="text-lg font-bold text-slate-900">
                    Alerts ({visibleAlerts.length}), ordered by deadline
                  </h2>
                  <p className="text-xs text-slate-700">
                    Each shows its evidence, the impact on four dimensions, the steps, and what to confirm with a professional.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                    {(
                      [
                        ['all', 'All'],
                        ['benefits', 'Benefits'],
                        ['tax', 'Tax'],
                        ['portfolio', 'Portfolio'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAlertFilter(key)}
                        className={`min-h-9 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          alertFilter === key ? 'bg-slate-900 text-white' : 'text-slate-700 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedAlerts(Object.fromEntries(alerts.map((a) => [a.id, true])))}
                    className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Expand all
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedAlerts({})}
                    className="min-h-9 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Collapse all
                  </button>
                </div>
              </div>

              <div className="mb-3">
                <Disclaimer />
              </div>

              <div className="space-y-4">
                {visibleAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    status={alertStatuses[alert.id]}
                    isExpanded={!!expandedAlerts[alert.id]}
                    onToggleExpand={() => setExpandedAlerts((prev) => ({ ...prev, [alert.id]: !prev[alert.id] }))}
                    onDecision={handleDecision}
                    onReopen={handleReopen}
                    previewRate={previewRate}
                    appliedRate={appliedRate}
                    onPreviewChange={setPreviewRate}
                    onApplyRate={() => setAppliedRate(previewRate)}
                    onResetPreview={() => setPreviewRate(appliedRate)}
                    tourBanner={renderTourBanner(alert)}
                  />
                ))}
              </div>
            </section>

            {/* Checklist */}
            <section aria-labelledby="checklist-title">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="checklist-title" className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  Continuous checklist: tax · portfolio · benefits
                </h2>
                <span className="text-xs text-slate-700">Flagged items open their alert</span>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {pillars.map((pillar) => {
                  const items = INITIAL_CHECKLIST.filter((c) => c.pillar === pillar.key);
                  return (
                    <div key={pillar.key} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <h3 className={`text-xs font-bold uppercase tracking-wider ${pillar.accent}`}>{pillar.title}</h3>
                        <span className="text-[11px] text-slate-700">{items.length} checks</span>
                      </div>
                      <ul className="mt-3 space-y-2.5">
                        {items.map((item) => {
                          const linkedStatus = item.linkedAlertId ? alertStatuses[item.linkedAlertId] : undefined;
                          const effectiveStatus =
                            linkedStatus === 'approved' ? 'approved' : linkedStatus === 'dismissed' ? 'monitoring' : item.status;
                          const body = (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-slate-900">{item.title}</span>
                                {effectiveStatus === 'action' && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-800 ring-1 ring-rose-200">
                                    <AlertCircle className="h-3 w-3" /> Action
                                  </span>
                                )}
                                {effectiveStatus === 'approved' && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-200">
                                    <CheckCircle2 className="h-3 w-3" /> Approved
                                  </span>
                                )}
                                {effectiveStatus === 'optimal' && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                    <CheckCircle2 className="h-3 w-3" /> On track
                                  </span>
                                )}
                                {effectiveStatus === 'monitoring' && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
                                    <Clock className="h-3 w-3" /> Watching
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs leading-snug text-slate-700">{item.summary}</p>
                            </>
                          );
                          return (
                            <li key={item.id}>
                              {item.linkedAlertId ? (
                                <button
                                  type="button"
                                  onClick={() => focusAlert(item.linkedAlertId!)}
                                  className="w-full cursor-pointer rounded-xl border border-slate-200/90 p-2.5 text-left transition hover:border-teal-300 hover:bg-slate-50"
                                >
                                  {body}
                                </button>
                              ) : (
                                <div className="rounded-xl border border-slate-100 bg-slate-50/40 p-2.5">{body}</div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>

            <JournalSection entries={journal} />
          </div>
        )}

        {activeTab === 'xray' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <h1 className="font-serif-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">ETF look-through</h1>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-700">
              Brokerage dashboards show funds (VTI, QQQ, VGT) as separate slices. Groundwork looks inside each fund and adds up
              the companies it holds, across every household account, to find concentration the surface view hides.
            </p>
            <div className="mt-5">
              <EtfLookthroughChart />
            </div>
          </div>
        )}

        {activeTab === 'journal' && <JournalSection entries={journal} />}

        {activeTab === 'architecture' && <ArchitecturePanel />}
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white px-4 py-6 text-xs text-slate-700 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <strong className="text-slate-900">Groundwork</strong>: public demo for the Dubai Create AI Agents Championship.
            Fictional household, US rules only. Educational; not tax, legal or investment advice.
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="font-semibold text-teal-800 underline underline-offset-2">
              Source
            </a>
            <a href={LICENSE_URL} target="_blank" rel="noreferrer" className="font-semibold text-teal-800 underline underline-offset-2">
              MIT License
            </a>
          </div>
        </div>
      </footer>

      <ProfessionalBriefModal
        isOpen={briefOpen}
        onClose={closeBrief}
        alerts={alerts}
        statuses={alertStatuses}
        appliedRate={appliedRate}
      />
    </div>
  );
}

export default App;
