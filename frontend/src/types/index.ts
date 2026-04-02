export type EvidenceType =
  | "patient_biopsy"
  | "clinical_cohort"
  | "cell_line"
  | "xenograft"
  | "in_vitro";

export type InvestigationTemplate =
  | "drug_resistance"
  | "target_discovery"
  | "biomarker"
  | "combination_therapy";

export type EffortLevel = "low" | "medium" | "high";

export interface Investigation {
  id: string;
  template: InvestigationTemplate;
  disease: string;
  context: string;
  therapy: string;
  question: string;
  entities: string[];
  created_at: string;
  status: string;
  mechanism_count: number;
  strongest_support: string[];
  highest_conflict: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  cluster: string;
  paper_count: number;
  contradiction_count: number;
  best_evidence_type: string;
  x?: number;
  y?: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  evidence_count: number;
  confidence: number;
  contradiction_count: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  clusters: string[];
  summary: string;
}

export interface Citation {
  id: string;
  type: string;
  title: string;
  url: string;
}

export interface EvidenceCard {
  id: string;
  claim: string;
  confidence: number;
  confidence_reason: string;
  evidence_type: EvidenceType;
  tags: string[];
  citations: Citation[];
  figure_refs: string[];
  edge_id: string;
}

export interface ContradictionCard {
  id: string;
  claim_a: string;
  claim_b: string;
  reason: string;
  citations_a: Citation[];
  citations_b: Citation[];
}

export interface EvidenceResponse {
  evidence: EvidenceCard[];
  contradictions: ContradictionCard[];
}

export interface ReasoningHop {
  step: number;
  entity: string;
  relation: string;
  evidence_summary: string;
  assumption: string;
  evidence_ids: string[];
}

export interface ReasoningTrace {
  id: string;
  query: string;
  hops: ReasoningHop[];
  conclusion: string;
}

export interface ExperimentSuggestion {
  id: string;
  title: string;
  resolves: string;
  readouts: string[];
  rationale: string;
  effort: EffortLevel;
  linked_node_ids: string[];
}

export interface SourceConfig {
  pubmed: boolean;
  clinical_trials: boolean;
  open_targets: boolean;
  curated_pack: boolean;
  year_from: number;
  year_to: number;
  evidence_types: EvidenceType[];
  prefer_human: boolean;
}

export interface ExportBrief {
  investigation_id: string;
  title: string;
  summary: string;
  top_mechanisms: string[];
  strongest_evidence: EvidenceCard[];
  contradictions: ContradictionCard[];
  next_experiments: ExperimentSuggestion[];
  markdown: string;
}
