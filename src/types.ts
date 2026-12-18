export type AlertCategory = 'benefits' | 'tax' | 'portfolio';

export type AlertSeverity = 'high' | 'medium';

export type AlertStatus = 'pending' | 'approved' | 'dismissed';

export type ProfessionalRole = 'CPA' | 'CFP' | 'CPA & CFP';

export interface EvidenceItem {
  label: string;
  value: string;
  source: string;
}

export interface ImpactMetric {
  dimension: 'Take-Home Pay' | 'Tax Liability' | 'Risk Profile' | 'Future Reserves';
  value: string;
  tone: 'positive' | 'neutral' | 'caution';
  detail: string;
}

export interface AgentAlert {
  id: string;
  code: string;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  subtitle: string;
  headlineValue: string;
  annualValueDollars: number;
  ruleTag: string;
  ledgerRef: string;
  evidence: EvidenceItem[];
  impacts: ImpactMetric[];
  actionTitle: string;
  actionSteps: string[];
  professionalRole: ProfessionalRole;
  professionalNote: string;
  professionalQuestions: string[];
  widgetType: 'match-sim' | 'tax-credit-compare' | 'tlh-swap' | 'etf-lookthrough';
}

export interface ChecklistItem {
  id: string;
  pillar: AlertCategory;
  title: string;
  summary: string;
  status: 'action' | 'monitoring' | 'optimal';
  linkedAlertId?: string;
  lastChecked: string;
}

export interface HouseholdGoal {
  id: string;
  title: string;
  category: AlertCategory;
  currentValue: number;
  targetValue: number;
  unit: 'currency' | 'months' | 'percent-max';
  displayCurrent: string;
  displayTarget: string;
  linkedAlertId?: string;
  note: string;
}

export interface JournalEntry {
  id: string;
  timestamp: string;
  commitHash: string;
  category: AlertCategory;
  title: string;
  decision: 'Approved' | 'Dismissed' | 'Verified' | 'Reopened';
  estimatedImpact: string;
  actor: string;
  rationale: string;
  professionalFlag?: ProfessionalRole;
  alertId?: string;
}

export interface EtfHolding {
  ticker: string;
  name: string;
  account: string;
  value: number;
  weightPct: number;
  category: 'Broad US' | 'Growth / Tech' | 'International' | 'Direct Equity' | 'Fixed Income';
  color: string;
}

export interface LookthroughIssuer {
  ticker: string;
  company: string;
  sector: string;
  policyCapPct: number;
  sources: {
    direct: number;
    vti: number;
    qqq: number;
    vgt: number;
  };
  rebalancedPct: number;
}
