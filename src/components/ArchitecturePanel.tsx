import React, { useState } from 'react';
import {
  BookOpen,
  Cloud,
  Cpu,
  Database,
  ExternalLink,
  FileCode2,
  HardDrive,
  KeyRound,
  Lock,
  NotebookPen,
  Puzzle,
  Server,
  ShieldCheck,
} from 'lucide-react';
import ruleYaml from '../../knowledge/us-tax-2026/irc-21-dependent-care.yaml?raw';
import etfSkill from '../../skills/etf-xray/SKILL.md?raw';
import tlhSkill from '../../skills/tlh-guard/SKILL.md?raw';
import {
  DEPENDENT_CARE,
  LICENSE_URL,
  REPO_URL,
  simulateDevon401k,
  sourceUrl,
  usd,
  usdSigned,
} from '../lib/model';

const SAMPLE_FILES = {
  rule: { path: 'knowledge/us-tax-2026/irc-21-dependent-care.yaml', label: 'Tax rule', content: ruleYaml },
  etf: { path: 'skills/etf-xray/SKILL.md', label: 'Skill: etf-xray', content: etfSkill },
  tlh: { path: 'skills/tlh-guard/SKILL.md', label: 'Skill: tlh-guard', content: tlhSkill },
};

const ben = simulateDevon401k(6);
const LEDGER_SAMPLE = `; Illustrative ledger entries (fictional household, simulated)
; status: pending your approval · bank logins used: none

2026-12-17 * "Devon 401(k) contribution proposal (BEN-01)"
  ; rule: plan document §4.2 (no year-end catch-up)
  ; impact: ${usdSigned(ben.deltaMatch)}/yr match, ${usd(ben.annualTaxDeferred)}/yr tax deferred
  approval_state  "pending"
  confirm_with    "CFP professional"

2026-12-17 * "Tag ${DEPENDENT_CARE.provider} for Form 2441 (TAX-02)"
  ; matched ${DEPENDENT_CARE.payments} payments, ${usd(DEPENDENT_CARE.careSpend)} (EIN XX-XXX0482)
  Expenses:Childcare:Oakridge  #form-2441
  est_credit_usd  ${DEPENDENT_CARE.credit2026}`;

type DeployMode = 'private' | 'hosted' | 'skills';

const DEPLOY_MODES: Record<
  DeployMode,
  { title: string; subtitle: string; egress: string; credentials: string; models: string; writes: string }
> = {
  private: {
    title: 'Private deploy',
    subtitle: 'Runs on your laptop, home server or private cloud.',
    egress: 'With a local model, no financial data leaves your machine. With an API model, choose a provider with zero data retention.',
    credentials: 'No bank logins: statements (CSV, OFX, paystub PDFs) are parsed locally',
    models: 'Local models (Llama, Qwen, Gemma) or your own API key (Claude, Gemini, GPT)',
    writes: 'Proposals only; you approve each one and every decision is journaled',
  },
  hosted: {
    title: 'Hosted',
    subtitle: 'An encrypted workspace with tax-rule updates included.',
    egress: 'Each household isolated and encrypted; bring-your-own-key supported',
    credentials: 'Statement upload, plus an optional read-only aggregator (never write access)',
    models: 'Switch model provider at any time',
    writes: 'You approve before any ledger tag or export',
  },
  skills: {
    title: 'Skills in your own agent',
    subtitle: 'Add Groundwork’s specialist skills to the AI assistant you already use.',
    egress: 'Inherits your agent’s sandbox and data rules',
    credentials: 'Reads your local ledger through a standard tool boundary (MCP or CLI)',
    models: 'Runs on whatever model powers your agent',
    writes: 'Emits proposals and professional briefs; the ledger stays read-only by default',
  },
};

const ExtLink: React.FC<{ href: string; children: React.ReactNode; className?: string }> = ({ href, children, className = '' }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className={`inline-flex items-center gap-1 font-medium text-teal-800 underline decoration-teal-300 underline-offset-2 hover:decoration-teal-700 ${className}`}
  >
    {children}
    <ExternalLink className="h-3 w-3 shrink-0" />
  </a>
);

const LAYERS = [
  {
    icon: Database,
    color: 'bg-teal-700',
    tag: 'Data',
    title: 'Local-first ledger',
    body: 'Plain-text ledger (mifo) for paystubs, tax lots and cash flows. Open-source release planned; this demo uses fictional data.',
    link: null,
  },
  {
    icon: BookOpen,
    color: 'bg-indigo-700',
    tag: 'Knowledge',
    title: 'Open tax rules',
    body: 'Year-versioned rules that cite the statute, not a model’s memory.',
    link: { href: sourceUrl('knowledge', 'tree'), label: 'knowledge/' },
  },
  {
    icon: Puzzle,
    color: 'bg-slate-900',
    tag: 'Skills',
    title: 'Open specialist skills',
    body: 'match-optimizer, dependent-care-planner, tlh-guard, etf-xray: each proposes, none can trade.',
    link: { href: sourceUrl('skills', 'tree'), label: 'skills/' },
  },
  {
    icon: Cpu,
    color: 'bg-amber-600',
    tag: 'Runtime',
    title: 'Private, hosted or in your agent',
    body: 'Run it privately, use a hosted version, or add the skills to your own agent. Works with any model.',
    link: null,
  },
];

/** Compact version shown near the top of the dashboard. */
export const ArchitectureStrip: React.FC<{ onOpenDetails: () => void }> = ({ onOpenDetails }) => (
  <section aria-labelledby="arch-strip-title" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <h2 id="arch-strip-title" className="flex items-center gap-2 text-sm font-bold text-slate-900">
        <ShieldCheck className="h-4 w-4 text-teal-700" />
        How it’s built: your ledger, open rules and skills, any model
      </h2>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <ExtLink href={REPO_URL}>Source on GitHub</ExtLink>
        <ExtLink href={LICENSE_URL}>MIT License</ExtLink>
        <button type="button" onClick={onOpenDetails} className="min-h-9 font-semibold text-slate-800 underline underline-offset-2 hover:text-slate-950">
          Architecture details
        </button>
      </div>
    </div>
    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {LAYERS.map(({ icon: Icon, color, tag, title, body, link }) => (
        <div key={tag} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white ${color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">{tag}</div>
            <div className="text-sm font-bold text-slate-900">{title}</div>
            <p className="mt-0.5 text-xs leading-snug text-slate-700">{body}</p>
            {link && (
              <div className="mt-1 text-xs">
                <ExtLink href={link.href}>
                  <code className="font-mono-code">{link.label}</code>
                </ExtLink>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </section>
);

export const ArchitecturePanel: React.FC = () => {
  const [deployMode, setDeployMode] = useState<DeployMode>('private');
  const [fileTab, setFileTab] = useState<keyof typeof SAMPLE_FILES | 'ledger'>('rule');
  const activeDeploy = DEPLOY_MODES[deployMode];
  const active =
    fileTab === 'ledger'
      ? { path: 'Illustrative ledger entry (not a file in the repo)', content: LEDGER_SAMPLE, label: 'Ledger' }
      : SAMPLE_FILES[fileTab];

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Open and private by design
        </div>
        <h2 className="mt-3 font-serif-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
          Own your ledger. Read every rule. Choose your runtime.
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-700">
          Groundwork keeps your financial records, the tax knowledge and the specialist skills in separate layers. Skills
          propose; you approve; nothing is executed at a bank or broker. The demo’s source, sample rules and skills are{' '}
          <ExtLink href={REPO_URL}>on GitHub</ExtLink> under the <ExtLink href={LICENSE_URL}>MIT License</ExtLink>.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-800">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <KeyRound className="h-3.5 w-3.5 text-teal-700" /> No bank logins
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <Lock className="h-3.5 w-3.5 text-teal-700" /> You approve every change
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
            <NotebookPen className="h-3.5 w-3.5 text-teal-700" /> Decisions journaled
          </span>
        </div>
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
          <strong>This demo:</strong> a static page with a fictional household. It connects to nothing, and the journal is
          kept only in this browser. The deployment options below are the planned product.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <h3 className="text-sm font-bold text-slate-900">Deployment options (planned)</h3>
          <p className="mt-1 text-xs text-slate-700">Pick one to see how data, logins and models are handled.</p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              [
                ['private', HardDrive, 'Private', 'Local / private cloud'],
                ['hosted', Cloud, 'Hosted', 'Managed workspace'],
                ['skills', Server, 'Your agent', 'Skills only'],
              ] as const
            ).map(([key, Icon, label, sub]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDeployMode(key)}
                className={`flex min-h-11 items-center gap-2 rounded-xl border p-3 text-left transition sm:flex-col sm:items-start ${
                  deployMode === key ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <Icon className={`h-4 w-4 ${deployMode === key ? 'text-teal-700' : 'text-slate-600'}`} />
                <span className="text-xs font-bold text-slate-900">{label}</span>
                <span className="text-[11px] text-slate-600">{sub}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <h4 className="text-sm font-bold text-slate-900">{activeDeploy.title}</h4>
            <p className="mt-1 text-xs text-slate-700">{activeDeploy.subtitle}</p>
            <dl className="mt-4 space-y-2.5 text-xs">
              {(
                [
                  ['Data boundary', activeDeploy.egress],
                  ['Bank and broker access', activeDeploy.credentials],
                  ['Models', activeDeploy.models],
                  ['Changes', activeDeploy.writes],
                ] as const
              ).map(([dt, dd]) => (
                <div key={dt} className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                  <dt className="font-semibold text-slate-700">{dt}</dt>
                  <dd className="mt-0.5 text-slate-900">{dd}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="flex flex-col gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <FileCode2 className="h-4 w-4 text-teal-700" />
              Read the sample files
            </h3>
            <p className="text-xs text-slate-700">The rule and skill files below are the real files in the repository.</p>
            <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  ['rule', 'Tax rule'],
                  ['etf', 'etf-xray'],
                  ['tlh', 'tlh-guard'],
                  ['ledger', 'Ledger (illustrative)'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFileTab(key)}
                  className={`min-h-9 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    fileTab === key ? 'bg-slate-900 text-white' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
              <span className="min-w-0 break-all font-mono-code text-[11px] text-slate-200">{active.path}</span>
              {fileTab !== 'ledger' && (
                <a
                  href={sourceUrl(active.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-teal-200 hover:bg-slate-700"
                >
                  View on GitHub <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            <pre className="font-mono-code max-h-96 overflow-auto p-4 text-[11.5px] leading-relaxed text-slate-100">
              <code>{active.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
