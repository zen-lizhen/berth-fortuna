import React, { useMemo, useState } from 'react';
import {
  HOUSEHOLD_PROFILE,
  INITIAL_ALERTS,
  INITIAL_CHECKLIST,
  INITIAL_JOURNAL,
  simulateDevon401k,
} from './data/householdData';
import { AlertCategory, AlertStatus, JournalEntry } from './types';
import { AlertCard } from './components/AlertCard';
import { EtfLookthroughChart } from './components/EtfLookthroughChart';
import { ArchitecturePanel } from './components/ArchitecturePanel';
import { JournalSection } from './components/JournalSection';
import { ProfessionalBriefModal } from './components/ProfessionalBriefModal';
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Layers,
  LayoutDashboard,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';

type ActiveTab = 'dashboard' | 'xray' | 'journal' | 'architecture';

function formatNowMt(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `2026-12-17 ${hh}:${mm} MT`;
}

function makeCommitHash(): string {
  return 'mifo:' + Math.random().toString(16).slice(2, 8);
}

const INITIAL_STATUSES: Record<string, AlertStatus> = {
  'alert-401k-match': 'pending',
  'alert-tax-credit': 'pending',
  'alert-tlh-vxus': 'pending',
  'alert-etf-concentration': 'pending',
};

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [alertStatuses, setAlertStatuses] = useState<Record<string, AlertStatus>>(INITIAL_STATUSES);
  const [expandedAlerts, setExpandedAlerts] = useState<Record<string, boolean>>({
    'alert-401k-match': true,
    'alert-tax-credit': false,
    'alert-tlh-vxus': false,
    'alert-etf-concentration': true,
  });
  const [alertFilter, setAlertFilter] = useState<'all' | AlertCategory>('all');
  const [devonRatePct, setDevonRatePct] = useState<number>(6.0);
  const [journal, setJournal] = useState<JournalEntry[]>(INITIAL_JOURNAL);
  const [briefOpen, setBriefOpen] = useState(false);

  const sim401k = useMemo(() => simulateDevon401k(devonRatePct), [devonRatePct]);

  // Dynamic value calculations
  const dynamicAlertValue = (alertId: string) => {
    if (alertId === 'alert-401k-match') {
      return Math.round(sim401k.deltaMatch + sim401k.annualTaxSavings);
    }
    const found = INITIAL_ALERTS.find((a) => a.id === alertId);
    return found ? found.annualValueDollars : 0;
  };

  const totalIdentifiedDollars = INITIAL_ALERTS.reduce(
    (sum, a) => sum + dynamicAlertValue(a.id),
    0
  );
  const approvedDollars = INITIAL_ALERTS.reduce(
    (sum, a) => (alertStatuses[a.id] === 'approved' ? sum + dynamicAlertValue(a.id) : sum),
    0
  );

  const pendingCount = Object.values(alertStatuses).filter((s) => s === 'pending').length;
  const approvedCount = Object.values(alertStatuses).filter((s) => s === 'approved').length;
  const briefCount = INITIAL_ALERTS.filter((a) => alertStatuses[a.id] !== 'dismissed').length;

  // Dynamic goals reflecting approvals
  const matchApproved = alertStatuses['alert-401k-match'] === 'approved';
  const etfApproved = alertStatuses['alert-etf-concentration'] === 'approved';

  const retirementCurrent =
    41440 + (matchApproved ? Math.round(sim401k.deltaEmp + sim401k.deltaMatch) : 0);
  const retirementTarget = 48540;
  const retirementPct = Math.min(100, Math.round((retirementCurrent / retirementTarget) * 100));

  const taxCaptureCurrent = 211 + approvedDollars;
  const taxCaptureTarget = 211 + totalIdentifiedDollars;
  const taxCapturePct = Math.min(
    100,
    Math.round((taxCaptureCurrent / Math.max(1, taxCaptureTarget)) * 100)
  );

  const nvdaExposure = etfApproved ? 5.7 : 11.3;

  const handleDecision = (
    alertId: string,
    decision: 'approved' | 'dismissed',
    rationale: string
  ) => {
    const alert = INITIAL_ALERTS.find((a) => a.id === alertId);
    if (!alert) return;

    setAlertStatuses((prev) => ({ ...prev, [alertId]: decision }));

    const impactText =
      alertId === 'alert-401k-match'
        ? `+$${Math.round(sim401k.deltaMatch).toLocaleString()}/yr match · -$${Math.round(
            sim401k.annualTaxSavings
          ).toLocaleString()}/yr tax (${devonRatePct.toFixed(1)}% rate)`
        : alert.headlineValue;

    const newEntry: JournalEntry = {
      id: `jrn-${Date.now()}`,
      timestamp: formatNowMt(),
      commitHash: makeCommitHash(),
      category: alert.category,
      title: `${alert.code}: ${alert.title}`,
      decision: decision === 'approved' ? 'Approved' : 'Dismissed',
      estimatedImpact: impactText,
      actor: 'Maya & Devon Patel (Demo User)',
      rationale,
      professionalFlag: decision === 'approved' ? alert.professionalRole : undefined,
      alertId,
    };

    setJournal((prev) => [newEntry, ...prev]);
  };

  const handleReopen = (alertId: string) => {
    const alert = INITIAL_ALERTS.find((a) => a.id === alertId);
    if (!alert) return;
    setAlertStatuses((prev) => ({ ...prev, [alertId]: 'pending' }));
    setJournal((prev) => [
      {
        id: `jrn-${Date.now()}`,
        timestamp: formatNowMt(),
        commitHash: makeCommitHash(),
        category: alert.category,
        title: `${alert.code}: ${alert.title}`,
        decision: 'Reopened',
        estimatedImpact: alert.headlineValue,
        actor: 'Maya & Devon Patel (Demo User)',
        rationale: 'Reopened alert for further scenario review.',
        alertId,
      },
      ...prev,
    ]);
  };

  const handleResetDemo = () => {
    setAlertStatuses(INITIAL_STATUSES);
    setDevonRatePct(6.0);
    setJournal(INITIAL_JOURNAL);
    setAlertFilter('all');
    setExpandedAlerts({
      'alert-401k-match': true,
      'alert-tax-credit': false,
      'alert-tlh-vxus': false,
      'alert-etf-concentration': true,
    });
  };

  const jumpToAlert = (alertId: string) => {
    setActiveTab('dashboard');
    setAlertFilter('all');
    setExpandedAlerts((prev) => ({ ...prev, [alertId]: true }));
    setTimeout(() => {
      const el = document.getElementById(alertId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const toggleAllAlerts = (expand: boolean) => {
    const next: Record<string, boolean> = {};
    INITIAL_ALERTS.forEach((a) => {
      next[a.id] = expand;
    });
    setExpandedAlerts(next);
  };

  const visibleAlerts =
    alertFilter === 'all'
      ? INITIAL_ALERTS
      : INITIAL_ALERTS.filter((a) => a.category === alertFilter);

  const pillars: { key: AlertCategory; title: string; accent: string }[] = [
    { key: 'benefits', title: 'Benefits & Payroll', accent: 'text-teal-700' },
    { key: 'tax', title: 'Tax Optimization', accent: 'text-indigo-700' },
    { key: 'portfolio', title: 'Portfolio & Risk', accent: 'text-amber-800' },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F6F7F9] text-slate-900">
      {/* Public Demo Disclosure Bar */}
      <div className="border-b border-teal-900/20 bg-slate-900 px-4 py-2 text-center text-[11px] font-medium text-slate-200">
        <span className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-300">
            Public Demo
          </span>
          <span>Fictional household data only ({HOUSEHOLD_PROFILE.names})</span>
          <span className="hidden text-slate-600 sm:inline">·</span>
          <span>No login &amp; no bank credentials</span>
          <span className="hidden text-slate-600 sm:inline">·</span>
          <span>Approval-gated writes · Pre-CPA / Pre-CFP Prototype</span>
        </span>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-editorial text-xl font-semibold tracking-tight text-slate-900">
                  PreAdvisor
                </span>
                <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 font-mono-code text-[10px] font-medium text-slate-600 sm:inline">
                  pre-CPA / pre-CFP
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Continuous Tax, Portfolio &amp; Benefits Specialist Agent
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav
            aria-label="Primary sections"
            className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0"
          >
            {(
              [
                { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'xray', label: 'ETF Look-Through', icon: Layers },
                { id: 'journal', label: `Journal (${journal.length})`, icon: BookOpen },
                { id: 'architecture', label: 'Open Architecture', icon: Cpu },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Utility Buttons */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <button
              type="button"
              onClick={() => setBriefOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 ring-1 ring-inset ring-indigo-200 transition hover:bg-indigo-100"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>CPA / CFP Brief</span>
              <span className="rounded-full bg-indigo-700 px-1.5 py-0.2 text-[10px] text-white tabular-nums">
                {briefCount}
              </span>
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset demo state"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-7">
            {/* Household Context & Live KPI Strip */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-teal-700">
                      <span className="h-2 w-2 rounded-full bg-teal-500" />
                      Continuous Check Active
                    </span>
                    <span>·</span>
                    <span>{HOUSEHOLD_PROFILE.ledgerVersion}</span>
                    <span>·</span>
                    <span>{HOUSEHOLD_PROFILE.rulesVersion}</span>
                  </div>
                  <h1 className="mt-1.5 font-serif-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                    {HOUSEHOLD_PROFILE.names} — Household Setup Review
                  </h1>
                  <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                    {HOUSEHOLD_PROFILE.filingStatus} · {HOUSEHOLD_PROFILE.location} · Combined W-2{' '}
                    <span className="tabular-nums font-semibold text-slate-800">$330,000</span> ·
                    Marginal Shield{' '}
                    <span className="tabular-nums font-semibold text-slate-800">28.4%</span> (24% Fed
                    + 4.4% CO) · Portfolio{' '}
                    <span className="tabular-nums font-semibold text-slate-800">$475,000</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 lg:self-center">
                  <Lock className="h-4 w-4 text-teal-700 shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-800">Read-Only Ledger Mode</div>
                    <div className="text-[11px] text-slate-500">
                      Last synced {HOUSEHOLD_PROFILE.lastSync}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Summary Metrics */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-teal-200/80 bg-teal-50/40 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-teal-800">
                    Identified Annual Value
                  </div>
                  <div className="mt-1 tabular-nums text-2xl font-bold text-teal-900">
                    ${totalIdentifiedDollars.toLocaleString()}
                    <span className="text-xs font-medium text-teal-700"> / yr</span>
                  </div>
                  <div className="mt-1 text-[11px] text-teal-800 tabular-nums">
                    ${approvedDollars.toLocaleString()} approved · $
                    {Math.max(0, totalIdentifiedDollars - approvedDollars).toLocaleString()} pending
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Actionable Alerts
                  </div>
                  <div className="mt-1 tabular-nums text-2xl font-bold text-slate-900">
                    {pendingCount}
                    <span className="text-xs font-medium text-slate-500"> pending</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600">
                    {approvedCount} approved &amp; journaled ·{' '}
                    {Object.values(alertStatuses).filter((s) => s === 'dismissed').length} dismissed
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    CPA / CFP Confirmations
                  </div>
                  <div className="mt-1 tabular-nums text-2xl font-bold text-indigo-800">
                    {briefCount}
                    <span className="text-xs font-medium text-slate-500"> queued</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBriefOpen(true)}
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:underline"
                  >
                    Open professional handoff brief <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Concentration Risk Alert
                  </div>
                  <div
                    className={`mt-1 tabular-nums text-2xl font-bold ${
                      etfApproved ? 'text-teal-700' : 'text-rose-700'
                    }`}
                  >
                    {nvdaExposure.toFixed(1)}%
                    <span className="text-xs font-medium text-slate-500"> NVDA</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-600">
                    {etfApproved
                      ? 'Staged trim brings within 6.0% IPS cap'
                      : 'Hidden ETF overlap (6.0% IPS cap)'}
                  </div>
                </div>
              </div>
            </section>

            {/* Household Goals Strip */}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-1.5">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
                  <Target className="h-4 w-4 text-teal-700" />
                  Household Goals (Live-Linked to Approvals)
                </h2>
                <span className="text-xs text-slate-500">
                  Approve alerts below to watch progress update
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {/* Goal 1: Retirement */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Retirement + Match</span>
                    <span className="tabular-nums font-bold text-teal-700">{retirementPct}%</span>
                  </div>
                  <div className="mt-1.5 tabular-nums text-lg font-bold text-slate-900">
                    ${retirementCurrent.toLocaleString()}
                    <span className="text-xs font-normal text-slate-500">
                      {' '}
                      / ${retirementTarget.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all duration-500"
                      style={{ width: `${retirementPct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    {matchApproved
                      ? `Approved BEN-01 (${devonRatePct.toFixed(1)}% rate) — full match on track`
                      : 'Missing $3,550/yr employer match (BEN-01)'}
                  </p>
                </div>

                {/* Goal 2: Cash Reserve */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Emergency Reserve</span>
                    <span className="tabular-nums font-bold text-indigo-700">75%</span>
                  </div>
                  <div className="mt-1.5 tabular-nums text-lg font-bold text-slate-900">
                    4.5 mo
                    <span className="text-xs font-normal text-slate-500"> ($54k / $72k goal)</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-3/4 rounded-full bg-indigo-600" />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500 tabular-nums">
                    12-mo runway at {devonRatePct.toFixed(1)}% 401(k):{' '}
                    <strong className="text-slate-700">
                      {sim401k.reserve12MoMonths.toFixed(1)} mo
                    </strong>
                  </p>
                </div>

                {/* Goal 3: Tax & Match Capture */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">2026 Value Captured</span>
                    <span className="tabular-nums font-bold text-teal-700">{taxCapturePct}%</span>
                  </div>
                  <div className="mt-1.5 tabular-nums text-lg font-bold text-slate-900">
                    ${taxCaptureCurrent.toLocaleString()}
                    <span className="text-xs font-normal text-slate-500">
                      {' '}
                      / ${taxCaptureTarget.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{ width: `${taxCapturePct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Match + tax shield + Form 2441 + TLH + CO 529
                  </p>
                </div>

                {/* Goal 4: Concentration Guard */}
                <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Single-Stock Cap</span>
                    <span
                      className={`tabular-nums font-bold ${
                        etfApproved ? 'text-teal-700' : 'text-rose-700'
                      }`}
                    >
                      {etfApproved ? 'In Policy' : 'Breached'}
                    </span>
                  </div>
                  <div className="mt-1.5 tabular-nums text-lg font-bold text-slate-900">
                    {nvdaExposure.toFixed(1)}%
                    <span className="text-xs font-normal text-slate-500"> vs ≤ 6.0% cap</span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        etfApproved ? 'bg-teal-600' : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, (nvdaExposure / 12) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-500">
                    {etfApproved
                      ? 'VGT IRA rotation + RSU trim staged (PRT-04)'
                      : 'NVDA look-through across VTI, QQQ, VGT'}
                  </p>
                </div>
              </div>
            </section>

            {/* Continuous Tax / Portfolio / Benefits Checklist */}
            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700">
                  <Sparkles className="h-4 w-4 text-teal-700" />
                  Continuous Setup Checklist (Tax · Portfolio · Benefits)
                </h2>
                <span className="text-xs text-slate-500">
                  Click any flagged item to inspect evidence &amp; simulate impact
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                {pillars.map((pillar) => {
                  const items = INITIAL_CHECKLIST.filter((c) => c.pillar === pillar.key);
                  return (
                    <div
                      key={pillar.key}
                      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                        <h3 className={`text-xs font-bold uppercase tracking-wider ${pillar.accent}`}>
                          {pillar.title}
                        </h3>
                        <span className="text-[11px] text-slate-400">{items.length} checks</span>
                      </div>

                      <ul className="mt-3 space-y-2.5">
                        {items.map((item) => {
                          const linkedStatus = item.linkedAlertId
                            ? alertStatuses[item.linkedAlertId]
                            : undefined;
                          const effectiveStatus =
                            linkedStatus === 'approved'
                              ? 'approved'
                              : linkedStatus === 'dismissed'
                              ? 'monitoring'
                              : item.status;

                          return (
                            <li key={item.id}>
                              <button
                                type="button"
                                disabled={!item.linkedAlertId}
                                onClick={() => item.linkedAlertId && jumpToAlert(item.linkedAlertId)}
                                className={`w-full rounded-xl border p-2.5 text-left transition ${
                                  item.linkedAlertId
                                    ? 'cursor-pointer border-slate-200/90 hover:border-teal-300 hover:bg-slate-50'
                                    : 'cursor-default border-slate-100 bg-slate-50/40'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs font-semibold text-slate-900">
                                    {item.title}
                                  </span>
                                  {effectiveStatus === 'action' && (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200">
                                      <AlertCircle className="h-2.5 w-2.5" /> Action
                                    </span>
                                  )}
                                  {effectiveStatus === 'approved' && (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 ring-1 ring-teal-200">
                                      <CheckCircle2 className="h-2.5 w-2.5" /> Approved
                                    </span>
                                  )}
                                  {effectiveStatus === 'optimal' && (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                      <CheckCircle2 className="h-2.5 w-2.5" /> Optimal
                                    </span>
                                  )}
                                  {effectiveStatus === 'monitoring' && (
                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                      <Clock className="h-2.5 w-2.5" /> Watching
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-[11px] leading-snug text-slate-600">
                                  {item.summary}
                                </p>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Specialist Agent Alerts Workspace */}
            <section>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Specialist Agent Alerts ({visibleAlerts.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each alert shows verified evidence, multi-dimensional impact, concrete action, CPA/CFP note, and journaled approval.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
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
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                          alertFilter === key
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleAllAlerts(true)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Expand all
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAllAlerts(false)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Collapse all
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {visibleAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    status={alertStatuses[alert.id]}
                    isExpanded={!!expandedAlerts[alert.id]}
                    onToggleExpand={() =>
                      setExpandedAlerts((prev) => ({ ...prev, [alert.id]: !prev[alert.id] }))
                    }
                    onDecision={handleDecision}
                    onReopen={handleReopen}
                    devonRatePct={devonRatePct}
                    onDevonRateChange={setDevonRatePct}
                  />
                ))}
              </div>
            </section>

            {/* Live Decision Journal */}
            <JournalSection entries={journal} />

            {/* Open & Private Architecture Panel */}
            <ArchitecturePanel />
          </div>
        )}

        {activeTab === 'xray' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
              <h1 className="font-serif-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
                Portfolio Look-Through Concentration X-Ray
              </h1>
              <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
                Most brokerage dashboards show fund tickers (VTI, QQQ, VGT) as separate slices. PreAdvisor expands ETF holdings to reveal hidden single-stock and sector overlap across all household accounts.
              </p>
              <div className="mt-5">
                <EtfLookthroughChart />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'journal' && <JournalSection entries={journal} />}

        {activeTab === 'architecture' && <ArchitecturePanel />}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white px-4 py-6 text-xs text-slate-500 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <strong className="text-slate-800">PreAdvisor</strong> — Public Prototype for Dubai Create AI Agents Championship. Fictional household data only; not individualized tax, legal, or investment advice.
          </div>
          <div className="flex items-center gap-3">
            <span>Open Ledger (mifo)</span>
            <span>·</span>
            <span>Open Financial Knowledge</span>
            <span>·</span>
            <span>Open Context Skills</span>
          </div>
        </div>
      </footer>

      {/* Ready-for-Professionals Brief Modal */}
      <ProfessionalBriefModal
        isOpen={briefOpen}
        onClose={() => setBriefOpen(false)}
        alerts={INITIAL_ALERTS}
        statuses={alertStatuses}
      />
    </div>
  );
}

export default App;
