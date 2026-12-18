export type AlertCategory = 'benefits' | 'tax' | 'portfolio';

export type AlertSeverity = 'high' | 'medium';

export type AlertStatus = 'pending' | 'approved' | 'dismissed';

export type ProfessionalRole = 'CPA' | 'CFP® professional' | 'CPA and CFP® professional';

export interface EvidenceItem {
  label: string;
  value: string;
  source: string;
}

export interface ImpactMetric {
  dimension: 'Take-home pay' | 'Taxes' | 'Risk' | 'Future reserves';
  value: string;
  tone: 'positive' | 'neutral' | 'caution';
  detail: string;
}

export interface AgentAlert {
  id: string;
  code: string;
  category: AlertCategory;
  severity: AlertSeverity;
  /** Position in the guided path (ordered by deadline, then impact). */
  tourOrder: number;
  /** What the judge should look at during the guided path. */
  tourHint: string;
  /** Plain-English one-liner that glosses the jargon. */
  plainTitle: string;
  /** What kind of money the headline figure is (they are never summed). */
  valueKind: string;
  deadline: string;
  title: string;
  subtitle: string;
  /** The one figure shared by the alert, KPI strip, brief and journal. */
  headlineValue: string;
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

export interface JournalEntry {
  id: string;
  timestamp: string;
  ref: string;
  category: AlertCategory;
  title: string;
  decision: 'Approved' | 'Dismissed' | 'Recorded' | 'Reopened';
  estimatedImpact: string;
  actor: string;
  rationale: string;
  professionalFlag?: ProfessionalRole;
  alertId?: string;
}
