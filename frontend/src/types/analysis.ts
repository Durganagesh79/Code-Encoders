export type RequirementStatus = 'confirmed' | 'unclear' | 'missing';
export type Priority = 'high' | 'medium' | 'low';
export type RequirementCategory =
  | 'scope'
  | 'design'
  | 'functionality'
  | 'technical'
  | 'content'
  | 'timeline'
  | 'responsibility'
  | 'acceptance'
  | 'deliverable';

export interface ProjectInfo {
  project_title: string;
  project_type: string | null;
  main_objective: string | null;
  target_audience: string | null;
}

export interface RequirementItem {
  id: string;
  item: string;
  category: RequirementCategory;
  status: RequirementStatus;
  evidence: string | null;
  evidence_verified: boolean;
  needs_review: boolean;
  explanation: string;
  priority: Priority;
  confidence?: number | null;
  source_type?: 'explicit' | 'recommendation';
}

export interface VagueTerm {
  id: string;
  term: string;
  evidence: string;
  evidence_verified: boolean;
  why_vague: string;
  decision_needed: string;
  suggested_question: string;
}

export interface MissingInfoItem {
  id: string;
  item: string;
  category: RequirementCategory;
  why_relevant: string;
  priority: Priority;
}

export interface ClarificationQuestion {
  question_id: string;
  question: string;
  related_requirement_id: string | null;
  category: RequirementCategory;
  priority: Priority;
  reason: string;
}

export interface DeliverableItem {
  id: string;
  task_name: string;
  description: string;
  related_requirement: string | null;
  status: 'confirmed' | 'awaiting_clarification' | 'optional_suggestion';
  category: RequirementCategory;
  completed: boolean;
}

export interface ScopeRisk {
  id: string;
  title: string;
  related_requirement: string | null;
  explanation: string;
  potential_impact: string;
  severity: Priority;
  suggested_mitigation: string;
}

export interface CompletenessCategory {
  category: RequirementCategory;
  label: string;
  score: number;
  applicable: boolean;
  confirmed_count: number;
  unclear_count: number;
  missing_count: number;
}

export interface CompletenessSummary {
  score: number;
  unresolved_high_priority: number;
  explanation: string;
  categories: CompletenessCategory[];
}

export interface BriefSection {
  id: string;
  heading: string;
  content: string;
  items: string[];
  status_tag?: 'confirmed' | 'requires_clarification' | 'to_be_confirmed' | 'notes';
}

export interface ProjectBrief {
  brief_id: string;
  analysis_id: string;
  project_title: string;
  generated_at: string;
  updated_at: string;
  disclaimer: string;
  sections: BriefSection[];
  original_sections: BriefSection[];
}

export interface AnalysisResult {
  analysis_id: string;
  project_title: string;
  original_request: string;
  analysis_mode: 'gemini' | 'demo';
  model_used: string | null;
  project_info: ProjectInfo;
  requirements: RequirementItem[];
  vague_terms: VagueTerm[];
  missing_information: MissingInfoItem[];
  clarification_questions: ClarificationQuestion[];
  deliverables: DeliverableItem[];
  risks: ScopeRisk[];
  completeness: CompletenessSummary;
  brief: ProjectBrief;
  status: 'draft' | 'in_review' | 'clarified';
  generated_at: string;
  disclaimer: string;
}

export interface HistorySummary {
  analysis_id: string;
  project_title: string;
  created_at: string;
  confirmed_count: number;
  unclear_count: number;
  missing_count: number;
  completeness_score: number;
  analysis_mode: 'gemini' | 'demo';
  status: 'draft' | 'in_review' | 'clarified';
}

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppSettings {
  workspaceName: string;
  theme: ThemePreference;
  preferDemoMode: boolean;
  autosaveLocalHistory: boolean;
  defaultExportIncludeMissing: boolean;
}

