from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


def _uid() -> str:
    return uuid.uuid4().hex[:12]


# ── Enums ──────────────────────────────────────────────────────────────
class EvidenceType(str, Enum):
    PATIENT_BIOPSY = "patient_biopsy"
    CLINICAL_COHORT = "clinical_cohort"
    CELL_LINE = "cell_line"
    XENOGRAFT = "xenograft"
    IN_VITRO = "in_vitro"


class InvestigationTemplate(str, Enum):
    DRUG_RESISTANCE = "drug_resistance"
    TARGET_DISCOVERY = "target_discovery"
    BIOMARKER = "biomarker"
    COMBINATION_THERAPY = "combination_therapy"


class EffortLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


# ── Investigation ──────────────────────────────────────────────────────
class InvestigationCreate(BaseModel):
    template: InvestigationTemplate
    disease: str
    context: str = ""
    therapy: str = ""
    question: str


class Investigation(BaseModel):
    id: str = Field(default_factory=_uid)
    template: InvestigationTemplate
    disease: str
    context: str = ""
    therapy: str = ""
    question: str
    entities: list[str] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "created"
    mechanism_count: int = 0
    strongest_support: list[str] = []
    highest_conflict: str = ""


# ── Graph ──────────────────────────────────────────────────────────────
class GraphNode(BaseModel):
    id: str
    label: str
    type: str  # mechanism, gene, drug, phenotype, pathway
    cluster: str = ""
    paper_count: int = 0
    contradiction_count: int = 0
    best_evidence_type: str = ""
    x: Optional[float] = None
    y: Optional[float] = None


class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str = ""
    evidence_count: int = 0
    confidence: float = 0.0
    contradiction_count: int = 0


class GraphData(BaseModel):
    nodes: list[GraphNode]
    edges: list[GraphEdge]
    clusters: list[str] = []
    summary: str = ""


# ── Evidence ───────────────────────────────────────────────────────────
class Citation(BaseModel):
    id: str
    type: str  # pmid, trial_id
    title: str
    url: str = ""


class EvidenceCard(BaseModel):
    id: str
    claim: str
    confidence: float
    confidence_reason: str = ""
    evidence_type: EvidenceType
    tags: list[str] = []
    citations: list[Citation] = []
    figure_refs: list[str] = []
    edge_id: str = ""


class ContradictionCard(BaseModel):
    id: str
    claim_a: str
    claim_b: str
    reason: str
    citations_a: list[Citation] = []
    citations_b: list[Citation] = []


class EvidenceResponse(BaseModel):
    evidence: list[EvidenceCard]
    contradictions: list[ContradictionCard]


# ── Reasoning ──────────────────────────────────────────────────────────
class ReasoningHop(BaseModel):
    step: int
    entity: str
    relation: str
    evidence_summary: str
    assumption: str = ""
    evidence_ids: list[str] = []


class ReasoningTrace(BaseModel):
    id: str = Field(default_factory=_uid)
    query: str
    hops: list[ReasoningHop]
    conclusion: str = ""


class ReasonRequest(BaseModel):
    query: str


# ── Experiments ────────────────────────────────────────────────────────
class ExperimentSuggestion(BaseModel):
    id: str
    title: str
    resolves: str
    readouts: list[str]
    rationale: str
    effort: EffortLevel
    linked_node_ids: list[str] = []


class ExperimentRequest(BaseModel):
    assays: list[str] = []
    model_types: list[str] = []
    goal: str = ""


# ── Sources ────────────────────────────────────────────────────────────
class SourceConfig(BaseModel):
    pubmed: bool = True
    clinical_trials: bool = True
    open_targets: bool = False
    curated_pack: bool = True
    year_from: int = 2016
    year_to: int = 2025
    evidence_types: list[EvidenceType] = [
        EvidenceType.PATIENT_BIOPSY,
        EvidenceType.CLINICAL_COHORT,
        EvidenceType.CELL_LINE,
    ]
    prefer_human: bool = True


class IngestRequest(BaseModel):
    sources: SourceConfig = SourceConfig()


class IngestResponse(BaseModel):
    status: str
    results_count: int
    message: str


# ── Export ─────────────────────────────────────────────────────────────
class ExportBrief(BaseModel):
    investigation_id: str
    title: str
    summary: str
    top_mechanisms: list[str]
    strongest_evidence: list[EvidenceCard]
    contradictions: list[ContradictionCard]
    next_experiments: list[ExperimentSuggestion]
    markdown: str
