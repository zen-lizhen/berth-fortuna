import React, { useState } from 'react';
import {
  BookOpen,
  Cloud,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  HardDrive,
  KeyRound,
  Lock,
  Puzzle,
  Server,
  ShieldCheck,
} from 'lucide-react';

type DeployMode = 'private' | 'hosted' | 'skills';
type ArtifactTab = 'ledger' | 'rules' | 'skill';

const DEPLOY_MODES: Record<
  DeployMode,
  {
    title: string;
    subtitle: string;
    badge: string;
    egress: string;
    credentials: string;
    models: string;
    writes: string;
    bestFor: string;
  }
> = {
  private: {
    title: 'Isolated Private Deploy',
    subtitle: 'Run entirely on your own laptop, home server, or private VPC container.',
    badge: 'Ultimate Privacy',
    egress: 'Zero external financial data egress (local Ollama / vLLM or zero-retention API)',
    credentials: 'No bank logins — CSV / OFX / paystub PDFs parsed locally into mifo',
    models: 'Local weights (Llama, Qwen, Gemma) or BYO API key (Claude, Gemini, GPT)',
    writes: 'Approval-gated dry-run diffs only; cryptographic commit per decision',
    bestFor: 'Privacy-first households, engineers, and family offices',
  },
  hosted: {
    title: 'Managed Hosted Provider',
    subtitle: 'Zero-setup encrypted cloud workspace with automatic ruleset updates.',
    badge: 'Turnkey Setup',
    egress: 'Tenant-isolated encrypted vault; bring-your-own-key (BYOK) supported',
    credentials: 'Statement dropzone + optional read-only aggregator (never write-enabled)',
    models: 'Switch model provider anytime — zero lock-in to a single AI vendor',
    writes: 'Human-in-the-loop approval required before any ledger tag or export',
    bestFor: 'Busy households wanting continuous monitoring without self-hosting',
  },
  skills: {
    title: 'Skills in Existing Everyday Agent',
    subtitle: 'Install PreAdvisor specialist skills directly into your personal AI agent.',
    badge: 'Composable Skills',
    egress: 'Inherits your existing agent sandbox and data governance policies',
    credentials: 'Reads your local mifo ledger via standard MCP / CLI tool boundary',
    models: 'Runs on whatever model powers your daily agent (Antigravity, Claude, Codex)',
    writes: 'Emits structured proposals + CPA/CFP briefs; ledger stays read-only by default',
    bestFor: 'Users already orchestrating life & work inside an everyday AI assistant',
  },
};

const ARTIFACT_SNIPPETS: Record<ArtifactTab, { filename: string; lang: string; content: string }> = {
  ledger: {
    filename: 'mifo/journal/2026-12-17-proposed.diff',
    lang: 'diff',
    content: `# mifo open-source ledger (read-only agent dry-run)
# Status: PENDING_USER_APPROVAL | Bank Credentials: NONE

+ 2026-12-17 * "Devon 401(k) Election Proposal (BEN-01)"
+   ; rule: US-Tax-Rules-2026.12 / Acme-SPD-4.2 (no true-up)
+   ; impact: +$3,550/yr match, -$1,008/yr tax, -$98/biweekly net
+   metadata:approval_state   "pending_human_signoff"
+   metadata:confirm_with     "CFP"

+ 2026-12-17 * "Tag Oakridge Youth Care for Form 2441 (TAX-02)"
+   ; matched 11 ACH entries totaling $7,400.00 (EIN 84-3910482)
+   Expenses:Childcare:Oakridge  #form-2441-eligible
+   metadata:est_credit_usd   1200.00`,
  },
  rules: {
    filename: 'knowledge/us-tax-2026/irc-21-dependent-care.yaml',
    lang: 'yaml',
    content: `rule_id: us.irc.21.dependent_care_credit
tax_year: 2026
effective_date: 2026-01-01
source_citation: "26 U.S.C. § 21 · IRS Form 2441"
auditable: true
parameters:
  max_qualifying_expenses:
    one_dependent: 3000
    two_or_more_dependents: 6000
  agi_floor_credit_rate: 0.20   # applies above $43,000 AGI
  requires_both_spouses_earned_income: true
  dcfsa_coordination: "subtract_dcfsa_from_cap_first"
confirm_with_professional:
  role: CPA
  checks:
    - "Verify provider EIN and itemized annual receipt"
    - "Exclude overnight camps (day camps qualify)"`,
  },
  skill: {
    filename: 'skills/etf-lookthrough-xray/SKILL.md',
    lang: 'markdown',
    content: `---
name: etf-lookthrough-xray
version: 0.4.2
permissions: [ledger:read, market_constituents:read]
writes_allowed: false
model_agnostic: true
---
## Trigger
Run monthly or whenever a new equity/ETF lot enters \`mifo\`.

## Procedure
1. Read all household holdings across taxable, 401(k), IRA, and HSA.
2. Expand ETFs (VTI, QQQ, VGT, VXUS, etc.) into issuer weights.
3. Sum direct equity + ETF constituent exposure per issuer & sector.
4. Flag any issuer > IPS single-stock cap (default 6.0%) or sector cap.
5. Output evidence, tax-aware rebalance options, and CFP review notes.`,
  },
};

export const ArchitecturePanel: React.FC = () => {
  const [deployMode, setDeployMode] = useState<DeployMode>('private');
  const [artifactTab, setArtifactTab] = useState<ArtifactTab>('ledger');

  const activeDeploy = DEPLOY_MODES[deployMode];
  const activeSnippet = ARTIFACT_SNIPPETS[artifactTab];

  return (
    <section className="space-y-6">
      {/* Intro Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Open & Private Architecture
            </div>
            <h2 className="mt-3 font-serif-editorial text-2xl font-semibold text-slate-900 sm:text-3xl">
              Own your ledger. Audit every rule. Choose your runtime.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
              Unlike closed balance trackers that harvest bank credentials or sell financial products,
              PreAdvisor separates your financial state, tax knowledge, and specialist agent skills into
              three open-source layers—with approval-gated writes and zero model lock-in.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <KeyRound className="h-3.5 w-3.5 text-teal-700" /> No Bank Credentials
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <Lock className="h-3.5 w-3.5 text-teal-700" /> Approval-Gated Writes
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <GitBranch className="h-3.5 w-3.5 text-teal-700" /> Journaled Decisions
            </span>
          </div>
        </div>

        {/* 4-Layer Open Stack */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Database className="h-4.5 w-4.5" />
            </div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-teal-700">
              Layer 1 · Data
            </div>
            <h3 className="mt-0.5 text-sm font-bold text-slate-900">
              Open-Source Ledger (mifo)
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Local-first, plain-text double-entry ledger capturing paystubs, tax lots, and cashflows.
              Live-used since Oct 2026; portable and version-controlled.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
              Layer 2 · Knowledge
            </div>
            <h3 className="mt-0.5 text-sm font-bold text-slate-900">
              Open Financial Knowledge
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Auditable, year-versioned tax rules, IRS thresholds, wash-sale logic, and ETF constituent
              tables—citing exact statutes rather than opaque LLM guesses.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
              <Puzzle className="h-4.5 w-4.5" />
            </div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Layer 3 · Context Engineering
            </div>
            <h3 className="mt-0.5 text-sm font-bold text-slate-900">
              Open Specialist Skills
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Modular skills (<code className="font-mono-code text-[11px]">match-optimizer</code>,{' '}
              <code className="font-mono-code text-[11px]">tlh-guard</code>,{' '}
              <code className="font-mono-code text-[11px]">etf-xray</code>) that enforce dry-run
              simulation and professional handoff checklists.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-600 text-white">
              <Cpu className="h-4.5 w-4.5" />
            </div>
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              Layer 4 · Runtime
            </div>
            <h3 className="mt-0.5 text-sm font-bold text-slate-900">
              Private, Hosted, or Any Model
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Deploy isolated for total privacy, pick a managed host, swap any model API (or local
              weights), or install straight into your existing agent.
            </p>
          </div>
        </div>
      </div>

      {/* Deployment Explorer + Inspectable Artifacts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Deployment Selector */}
        <div className="min-w-0 lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900">Choose Deployment & Model Topology</h3>
          <p className="mt-1 text-xs text-slate-500">
            Click a topology to inspect how privacy, credentials, and model APIs behave.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDeployMode('private')}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                deployMode === 'private'
                  ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <HardDrive
                className={`h-4 w-4 ${
                  deployMode === 'private' ? 'text-teal-700' : 'text-slate-500'
                }`}
              />
              <span className="mt-2 text-xs font-bold text-slate-900">Isolated Private</span>
              <span className="mt-0.5 text-[10px] text-slate-500">Local / VPC</span>
            </button>

            <button
              type="button"
              onClick={() => setDeployMode('hosted')}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                deployMode === 'hosted'
                  ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <Cloud
                className={`h-4 w-4 ${
                  deployMode === 'hosted' ? 'text-teal-700' : 'text-slate-500'
                }`}
              />
              <span className="mt-2 text-xs font-bold text-slate-900">Hosted Vault</span>
              <span className="mt-0.5 text-[10px] text-slate-500">Managed Cloud</span>
            </button>

            <button
              type="button"
              onClick={() => setDeployMode('skills')}
              className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                deployMode === 'skills'
                  ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <Server
                className={`h-4 w-4 ${
                  deployMode === 'skills' ? 'text-teal-700' : 'text-slate-500'
                }`}
              />
              <span className="mt-2 text-xs font-bold text-slate-900">Agent Skills</span>
              <span className="mt-0.5 text-[10px] text-slate-500">BYO Agent</span>
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900">{activeDeploy.title}</h4>
              <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                {activeDeploy.badge}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">{activeDeploy.subtitle}</p>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                <dt className="font-semibold text-slate-500">Data Boundary</dt>
                <dd className="mt-0.5 text-slate-800">{activeDeploy.egress}</dd>
              </div>
              <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                <dt className="font-semibold text-slate-500">Bank & Broker Access</dt>
                <dd className="mt-0.5 text-slate-800">{activeDeploy.credentials}</dd>
              </div>
              <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                <dt className="font-semibold text-slate-500">Model Freedom</dt>
                <dd className="mt-0.5 text-slate-800">{activeDeploy.models}</dd>
              </div>
              <div className="rounded-lg bg-white p-2.5 ring-1 ring-slate-200/80">
                <dt className="font-semibold text-slate-500">Write Governance</dt>
                <dd className="mt-0.5 text-slate-800">{activeDeploy.writes}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Inspectable Open-Source Artifacts */}
        <div className="min-w-0 lg:col-span-6 flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <FileCode2 className="h-4 w-4 text-teal-700" />
                Inspect Open Artifacts
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Plain-text, auditable files power every alert and recommendation.
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {(
                [
                  ['ledger', 'mifo Diff'],
                  ['rules', 'Tax Rule'],
                  ['skill', 'Agent Skill'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setArtifactTab(key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    artifactTab === key
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
              <span className="font-mono-code text-[11px] text-slate-300">
                {activeSnippet.filename}
              </span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] uppercase text-teal-300">
                read-only preview
              </span>
            </div>
            <pre className="font-mono-code overflow-x-auto p-4 text-[11.5px] leading-relaxed text-slate-200">
              <code>{activeSnippet.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
};
