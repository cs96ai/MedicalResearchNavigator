from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional

from app.config import get_settings
from app.models import (
    InvestigationCreate,
    Investigation,
    InvestigationTemplate,
    GraphData,
    EvidenceResponse,
    ReasonRequest,
    ReasoningTrace,
    ReasoningHop,
    ExperimentRequest,
    ExperimentSuggestion,
    IngestRequest,
    IngestResponse,
    ExportBrief,
    EvidenceCard,
)
from app.seed_data import (
    DEMO_INVESTIGATION,
    DEMO_GRAPH,
    DEMO_EVIDENCE,
    DEMO_CONTRADICTIONS,
    DEMO_REASONING_TRACES,
    DEMO_EXPERIMENTS,
    DEFAULT_EVIDENCE,
)

import json
import uuid
import copy
from datetime import datetime
from openai import AsyncOpenAI

settings = get_settings()

_openai_client: AsyncOpenAI | None = None
if settings.openai_api_key:
    _openai_client = AsyncOpenAI(api_key=settings.openai_api_key)

app = FastAPI(
    title="BenchSci Hypothesis Navigator",
    version="0.1.0",
    description="Scientific reasoning workspace API",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory store ────────────────────────────────────────────────────
_investigations: dict[str, Investigation] = {
    DEMO_INVESTIGATION.id: DEMO_INVESTIGATION,
}
_graphs: dict[str, GraphData] = {
    DEMO_INVESTIGATION.id: DEMO_GRAPH,
}


# ── Health ─────────────────────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "env": settings.env}


# ── Investigations ─────────────────────────────────────────────────────
@app.post("/investigations", response_model=Investigation)
async def create_investigation(body: InvestigationCreate):
    inv = Investigation(
        id=uuid.uuid4().hex[:12],
        template=body.template,
        disease=body.disease,
        context=body.context,
        therapy=body.therapy,
        question=body.question,
        entities=[body.disease, body.therapy, body.context, "resistance"],
        created_at=datetime.utcnow(),
        status="created",
    )
    _investigations[inv.id] = inv
    return inv


@app.get("/investigations", response_model=list[Investigation])
async def list_investigations():
    return list(_investigations.values())


@app.get("/investigations/{inv_id}", response_model=Investigation)
async def get_investigation(inv_id: str):
    inv = _investigations.get(inv_id)
    if not inv:
        raise HTTPException(404, "Investigation not found")
    return inv


# ── Ingest ─────────────────────────────────────────────────────────────
@app.post("/investigations/{inv_id}/ingest", response_model=IngestResponse)
async def ingest(inv_id: str, body: IngestRequest):
    inv = _investigations.get(inv_id)
    if not inv:
        raise HTTPException(404, "Investigation not found")

    # For demo: copy the demo graph data to this investigation
    _graphs[inv_id] = copy.deepcopy(DEMO_GRAPH)
    inv.status = "complete"
    inv.mechanism_count = 6
    inv.strongest_support = ["MET amplification", "EGFR C797S"]
    inv.highest_conflict = "EMT vs small-cell transformation"

    return IngestResponse(
        status="complete",
        results_count=142,
        message="Ingested 142 results from selected sources. Extracted 6 mechanism families.",
    )


# ── Graph ──────────────────────────────────────────────────────────────
@app.get("/investigations/{inv_id}/graph", response_model=GraphData)
async def get_graph(inv_id: str):
    graph = _graphs.get(inv_id)
    if not graph:
        # Return demo graph for any investigation
        return DEMO_GRAPH
    return graph


# ── Evidence ───────────────────────────────────────────────────────────
@app.get("/investigations/{inv_id}/evidence", response_model=EvidenceResponse)
async def get_evidence(inv_id: str, edge_id: Optional[str] = Query(None), node_id: Optional[str] = Query(None)):
    if not _investigations.get(inv_id):
        raise HTTPException(404, "Investigation not found")

    evidence_cards: list[EvidenceCard] = []
    contradictions = []

    if edge_id:
        evidence_cards = DEMO_EVIDENCE.get(edge_id, DEFAULT_EVIDENCE)
        contradictions = DEMO_CONTRADICTIONS.get(edge_id, [])
    elif node_id:
        # Collect evidence from all edges connected to this node
        graph = _graphs.get(inv_id, DEMO_GRAPH)
        for edge in graph.edges:
            if edge.source == node_id or edge.target == node_id:
                edge_evidence = DEMO_EVIDENCE.get(edge.id, DEFAULT_EVIDENCE)
                evidence_cards.extend(edge_evidence)
                contradictions.extend(DEMO_CONTRADICTIONS.get(edge.id, []))
    else:
        # Return all evidence
        for cards in DEMO_EVIDENCE.values():
            evidence_cards.extend(cards)
        for contras in DEMO_CONTRADICTIONS.values():
            contradictions.extend(contras)

    return EvidenceResponse(evidence=evidence_cards, contradictions=contradictions)


# ── Reasoning ──────────────────────────────────────────────────────────

def _build_graph_context(inv_id: str) -> str:
    """Serialize the knowledge graph + evidence into a text context for the LLM."""
    graph = _graphs.get(inv_id, DEMO_GRAPH)
    lines = ["## Knowledge Graph\n"]
    lines.append("### Nodes")
    for n in graph.nodes:
        conflict_str = f", {n.contradiction_count} contradictions" if n.contradiction_count else ""
        lines.append(f"- **{n.label}** (id={n.id}, type={n.type}, cluster={n.cluster}, {n.paper_count} papers{conflict_str})")
    lines.append("\n### Edges")
    for e in graph.edges:
        conflict_str = f", {e.contradiction_count} contradictions" if e.contradiction_count else ""
        lines.append(f"- {e.source} → {e.target}: \"{e.label}\" (id={e.id}, confidence={e.confidence}, {e.evidence_count} papers{conflict_str})")
    lines.append("\n### Evidence Cards")
    for edge_id, cards in DEMO_EVIDENCE.items():
        for card in cards:
            lines.append(f"- [{card.id}] edge={card.edge_id}: \"{card.claim}\" (confidence={card.confidence}, type={card.evidence_type.value})")
    lines.append("\n### Contradictions")
    for edge_id, contras in DEMO_CONTRADICTIONS.items():
        for c in contras:
            lines.append(f"- edge={edge_id}: A=\"{c.claim_a}\" vs B=\"{c.claim_b}\" — Reason: {c.reason}")
    return "\n".join(lines)


REASONING_SYSTEM_PROMPT = """You are a scientific reasoning engine for a drug resistance research workspace.
You analyze a knowledge graph of biological mechanisms and evidence to answer multi-hop reasoning questions.

You MUST respond with valid JSON matching this exact schema:
{
  "hops": [
    {
      "step": 1,
      "entity": "Entity name from the graph",
      "relation": "Short relation description",
      "evidence_summary": "1-2 sentence summary of the evidence for this hop",
      "assumption": "Any assumptions or caveats (empty string if none)",
      "evidence_ids": ["ev1a", "ev4a"]
    }
  ],
  "conclusion": "2-3 sentence conclusion synthesizing the reasoning chain"
}

Rules:
- Use 2-5 hops to trace a path through the knowledge graph.
- Reference real evidence card IDs (ev1a, ev1b, ev2a, etc.) from the provided context.
- Flag assumptions clearly (e.g., "cell-line only", "small sample size").
- Be scientifically precise. Do not invent data not present in the context.
- The conclusion should be actionable — suggest what this means for treatment or next experiments.
- Respond ONLY with the JSON object, no markdown fences or extra text."""


@app.post("/investigations/{inv_id}/reason", response_model=ReasoningTrace)
async def reason(inv_id: str, body: ReasonRequest):
    if not _investigations.get(inv_id):
        raise HTTPException(404, "Investigation not found")

    # If OpenAI is not configured, fall back to demo traces
    if not _openai_client:
        query_lower = body.query.lower()
        for trace in DEMO_REASONING_TRACES:
            trace_keywords = trace.query.lower()
            if any(kw in query_lower for kw in ["met", "mapk", "amplification"]) and "met" in trace_keywords:
                return trace
            if any(kw in query_lower for kw in ["emt", "small-cell", "transformation"]) and "emt" in trace_keywords:
                return trace
            if any(kw in query_lower for kw in ["c797s", "co-occur", "cooccur"]) and "c797s" in trace_keywords:
                return trace
        return DEMO_REASONING_TRACES[0]

    # Build graph context for the LLM
    graph_context = _build_graph_context(inv_id)

    try:
        response = await _openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": REASONING_SYSTEM_PROMPT},
                {"role": "user", "content": f"{graph_context}\n\n## User Question\n{body.query}"},
            ],
            temperature=0.3,
            max_tokens=1500,
        )

        raw = response.choices[0].message.content or ""
        # Strip markdown fences if present
        raw = raw.strip()
        if raw.startswith("```"):
            raw = raw.split("\n", 1)[1] if "\n" in raw else raw[3:]
            if raw.endswith("```"):
                raw = raw[:-3]
            raw = raw.strip()

        parsed = json.loads(raw)

        hops = [
            ReasoningHop(
                step=h.get("step", i + 1),
                entity=h.get("entity", ""),
                relation=h.get("relation", ""),
                evidence_summary=h.get("evidence_summary", ""),
                assumption=h.get("assumption", ""),
                evidence_ids=h.get("evidence_ids", []),
            )
            for i, h in enumerate(parsed.get("hops", []))
        ]

        return ReasoningTrace(
            query=body.query,
            hops=hops,
            conclusion=parsed.get("conclusion", ""),
        )

    except Exception as e:
        # On any failure, fall back to demo traces with error info
        print(f"OpenAI reasoning error: {e}")
        return ReasoningTrace(
            query=body.query,
            hops=[ReasoningHop(step=1, entity="Error", relation="LLM call failed", evidence_summary=str(e))],
            conclusion=f"OpenAI reasoning failed: {e}. Showing fallback.",
        )


# ── Experiments ────────────────────────────────────────────────────────
@app.post("/investigations/{inv_id}/experiments", response_model=list[ExperimentSuggestion])
async def suggest_experiments(inv_id: str, body: ExperimentRequest):
    if not _investigations.get(inv_id):
        raise HTTPException(404, "Investigation not found")
    return DEMO_EXPERIMENTS


# ── Export ─────────────────────────────────────────────────────────────
@app.get("/investigations/{inv_id}/export", response_model=ExportBrief)
async def export_brief(inv_id: str):
    inv = _investigations.get(inv_id)
    if not inv:
        raise HTTPException(404, "Investigation not found")

    all_evidence = []
    for cards in DEMO_EVIDENCE.values():
        all_evidence.extend(cards)

    all_contradictions = []
    for contras in DEMO_CONTRADICTIONS.values():
        all_contradictions.extend(contras)

    top_mechanisms = ["MET Amplification", "EGFR C797S", "HER2 Amplification", "MAPK Reactivation", "EMT", "Small-Cell Transformation"]

    md = f"""# Investigation Brief: {inv.question}

## Disease: {inv.disease} | Context: {inv.context} | Therapy: {inv.therapy}

## Top Mechanisms ({inv.mechanism_count} families detected)
{chr(10).join(f"- **{m}**" for m in top_mechanisms)}

## Strongest Evidence
- **MET Amplification**: 38 papers, confidence 0.92 (patient biopsy)
- **EGFR C797S**: 45 papers, confidence 0.95 (patient biopsy)

## Key Contradictions
- **EMT vs Small-Cell Transformation**: Temporal relationship unclear; different model systems yield conflicting results
- **MAPK Reactivation**: May be passenger rather than driver in some contexts

## Recommended Next Experiments
1. **Serial biopsy scRNA-seq** — Resolve EMT vs transformation timeline (High effort)
2. **MET + MEK combination PDX** — Test dual bypass hypothesis (Medium effort)
3. **C797S allele-specific inhibitor screen** — Identify configuration-specific drugs (Low effort)
4. **HER2 phosphoproteomics** — Map downstream pathway activation (Medium effort)

---
*Generated by Hypothesis Navigator | {datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")}*
"""

    return ExportBrief(
        investigation_id=inv.id,
        title=inv.question,
        summary=DEMO_GRAPH.summary,
        top_mechanisms=top_mechanisms,
        strongest_evidence=all_evidence[:4],
        contradictions=all_contradictions,
        next_experiments=DEMO_EXPERIMENTS,
        markdown=md,
    )
