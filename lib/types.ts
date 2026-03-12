export type CommunicationChannel = "email" | "portal" | "text";
export type PriorityBand = "critical" | "high" | "medium" | "low";

export interface StudentProfile {
  name: string;
  highSchool: string;
  intendedMajor: string;
  location: string;
  graduationYear: number;
}

export interface CampusCommunication {
  id: string;
  sender: string;
  subject: string;
  channel: CommunicationChannel;
  receivedAt: string;
  body: string;
  tag: "admissions" | "financial-aid" | "scholarship" | "housing" | "advisor";
}

export interface CampusScenario {
  student: StudentProfile;
  communications: CampusCommunication[];
}

export interface EvidenceItem {
  communicationId: string;
  subject: string;
  sender: string;
  quote: string;
  rationale: string;
}

export interface TaskItem {
  id: string;
  title: string;
  dueAt: string | null;
  priorityScore: number;
  priorityBand: PriorityBand;
  riskFlag: string;
  recommendedAction: string;
  whyItMatters: string;
  evidence: EvidenceItem[];
}

export interface FollowUpDraft {
  id: string;
  communicationId: string;
  to: string;
  subject: string;
  body: string;
  tone: "proactive" | "clarifying" | "confirmation";
}

export interface TimelineEntry {
  id: string;
  label: string;
  dueAt: string;
  band: PriorityBand;
}

export interface AnalysisSummary {
  headline: string;
  narrative: string;
  urgentTaskCount: number;
  scholarshipRiskCount: number;
  nextDeadlineLabel: string;
  riskFlags: string[];
}

export interface ProviderMeta {
  mode: "mock" | "bedrock";
  label: string;
  model: string;
  grounded: boolean;
  notes?: string;
}

export interface AnalysisResult {
  generatedAt: string;
  summary: AnalysisSummary;
  tasks: TaskItem[];
  timeline: TimelineEntry[];
  followUpDrafts: FollowUpDraft[];
  provider: ProviderMeta;
}
