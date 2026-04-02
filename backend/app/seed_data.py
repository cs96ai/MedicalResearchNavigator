"""
Demo seed data: NSCLC / EGFR-mutant / Osimertinib resistance scenario.
"""
from app.models import (
    Investigation,
    InvestigationTemplate,
    GraphNode,
    GraphEdge,
    GraphData,
    EvidenceCard,
    EvidenceType,
    Citation,
    ContradictionCard,
    ReasoningHop,
    ReasoningTrace,
    ExperimentSuggestion,
    EffortLevel,
)

# ── Investigation ──────────────────────────────────────────────────────
DEMO_INVESTIGATION = Investigation(
    id="demo_nsclc_01",
    template=InvestigationTemplate.DRUG_RESISTANCE,
    disease="NSCLC",
    context="EGFR-mutant",
    therapy="Osimertinib",
    question="What mechanisms drive resistance to osimertinib in EGFR-mutant NSCLC?",
    entities=["EGFR", "osimertinib", "NSCLC", "resistance"],
    status="complete",
    mechanism_count=6,
    strongest_support=["MET amplification", "EGFR C797S"],
    highest_conflict="EMT vs small-cell transformation",
)

# ── Graph ──────────────────────────────────────────────────────────────
_nodes = [
    GraphNode(id="n_center", label="Osimertinib Resistance\n(EGFR-mut NSCLC)", type="drug", cluster="center", paper_count=142, contradiction_count=8, best_evidence_type="patient biopsy", x=0, y=0),
    # MET cluster
    GraphNode(id="n_met", label="MET Amplification", type="mechanism", cluster="MET amplification", paper_count=38, contradiction_count=1, best_evidence_type="patient biopsy", x=-300, y=-200),
    GraphNode(id="n_met_pathway", label="HGF/MET Signaling", type="pathway", cluster="MET amplification", paper_count=22, x=-500, y=-300),
    GraphNode(id="n_met_phenotype", label="Bypass Activation", type="phenotype", cluster="MET amplification", paper_count=15, x=-500, y=-100),
    # C797S cluster
    GraphNode(id="n_c797s", label="EGFR C797S", type="mechanism", cluster="EGFR C797S", paper_count=45, contradiction_count=2, best_evidence_type="patient biopsy", x=300, y=-200),
    GraphNode(id="n_c797s_cis", label="C797S cis (T790M)", type="gene", cluster="EGFR C797S", paper_count=18, x=500, y=-300),
    GraphNode(id="n_c797s_trans", label="C797S trans", type="gene", cluster="EGFR C797S", paper_count=12, x=500, y=-100),
    # HER2 cluster
    GraphNode(id="n_her2", label="HER2 Amplification", type="mechanism", cluster="HER2 amplification", paper_count=19, contradiction_count=1, best_evidence_type="clinical cohort", x=-300, y=200),
    GraphNode(id="n_her2_signal", label="ERBB2 Signaling", type="pathway", cluster="HER2 amplification", paper_count=11, x=-500, y=200),
    # MAPK cluster
    GraphNode(id="n_mapk", label="MAPK Reactivation", type="mechanism", cluster="MAPK reactivation", paper_count=24, contradiction_count=2, best_evidence_type="cell line", x=300, y=200),
    GraphNode(id="n_ras", label="KRAS/NRAS Mutations", type="gene", cluster="MAPK reactivation", paper_count=14, x=500, y=200),
    GraphNode(id="n_braf", label="BRAF V600E", type="gene", cluster="MAPK reactivation", paper_count=8, x=500, y=300),
    # EMT cluster
    GraphNode(id="n_emt", label="EMT", type="mechanism", cluster="EMT", paper_count=16, contradiction_count=3, best_evidence_type="cell line", x=0, y=350),
    GraphNode(id="n_vim", label="Vimentin(+) / E-cadherin(-)", type="phenotype", cluster="EMT", paper_count=10, x=-150, y=450),
    # Small-cell transformation
    GraphNode(id="n_sclc", label="Small-Cell Transformation", type="mechanism", cluster="Small-cell transformation", paper_count=12, contradiction_count=3, best_evidence_type="patient biopsy", x=0, y=-350),
    GraphNode(id="n_rb1", label="RB1 Loss", type="gene", cluster="Small-cell transformation", paper_count=9, x=-150, y=-450),
    GraphNode(id="n_tp53", label="TP53 Mutation", type="gene", cluster="Small-cell transformation", paper_count=11, x=150, y=-450),
]

_edges = [
    GraphEdge(id="e1", source="n_center", target="n_met", label="resistance mechanism", evidence_count=38, confidence=0.92, contradiction_count=1),
    GraphEdge(id="e2", source="n_met", target="n_met_pathway", label="activates", evidence_count=22, confidence=0.88),
    GraphEdge(id="e3", source="n_met", target="n_met_phenotype", label="causes", evidence_count=15, confidence=0.85),
    GraphEdge(id="e4", source="n_center", target="n_c797s", label="resistance mechanism", evidence_count=45, confidence=0.95, contradiction_count=2),
    GraphEdge(id="e5", source="n_c797s", target="n_c797s_cis", label="subtype", evidence_count=18, confidence=0.90),
    GraphEdge(id="e6", source="n_c797s", target="n_c797s_trans", label="subtype", evidence_count=12, confidence=0.82),
    GraphEdge(id="e7", source="n_center", target="n_her2", label="resistance mechanism", evidence_count=19, confidence=0.78, contradiction_count=1),
    GraphEdge(id="e8", source="n_her2", target="n_her2_signal", label="activates", evidence_count=11, confidence=0.75),
    GraphEdge(id="e9", source="n_center", target="n_mapk", label="resistance mechanism", evidence_count=24, confidence=0.80, contradiction_count=2),
    GraphEdge(id="e10", source="n_mapk", target="n_ras", label="driven by", evidence_count=14, confidence=0.77),
    GraphEdge(id="e11", source="n_mapk", target="n_braf", label="driven by", evidence_count=8, confidence=0.70),
    GraphEdge(id="e12", source="n_center", target="n_emt", label="resistance mechanism", evidence_count=16, confidence=0.62, contradiction_count=3),
    GraphEdge(id="e13", source="n_emt", target="n_vim", label="marker", evidence_count=10, confidence=0.65),
    GraphEdge(id="e14", source="n_center", target="n_sclc", label="resistance mechanism", evidence_count=12, confidence=0.68, contradiction_count=3),
    GraphEdge(id="e15", source="n_sclc", target="n_rb1", label="requires", evidence_count=9, confidence=0.80),
    GraphEdge(id="e16", source="n_sclc", target="n_tp53", label="co-occurs", evidence_count=11, confidence=0.78),
    GraphEdge(id="e17", source="n_met", target="n_mapk", label="cross-activates", evidence_count=6, confidence=0.55),
]

DEMO_GRAPH = GraphData(
    nodes=_nodes,
    edges=_edges,
    clusters=["MET amplification", "EGFR C797S", "HER2 amplification", "MAPK reactivation", "EMT", "Small-cell transformation"],
    summary="6 mechanism families detected. Strongest support: MET amplification, EGFR C797S. Highest conflict: EMT vs small-cell transformation.",
)

# ── Evidence ───────────────────────────────────────────────────────────
DEMO_EVIDENCE: dict[str, list[EvidenceCard]] = {
    "e1": [
        EvidenceCard(
            id="ev1a", edge_id="e1",
            claim="MET amplification is a major bypass mechanism conferring osimertinib resistance in EGFR-mutant NSCLC",
            confidence=0.92, confidence_reason="Supported by 38 papers including patient biopsy data from multiple independent cohorts",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Cohort", "Biopsy"],
            citations=[
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
                Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/29596911"),
                Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance", url="https://pubmed.ncbi.nlm.nih.gov/31816676"),
            ],
            figure_refs=["Fig 2A (genomic profiling)", "Fig 3B (MET FISH)"],
        ),
        EvidenceCard(
            id="ev1b", edge_id="e1",
            claim="MET amplification detected in 5-26% of post-osimertinib biopsies across studies",
            confidence=0.85, confidence_reason="Range reflects heterogeneity in detection methods (FISH vs NGS) and cohort sizes",
            evidence_type=EvidenceType.CLINICAL_COHORT,
            tags=["Human", "Cohort"],
            citations=[
                Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/29596911"),
                Citation(id="PMID:32540409", type="pmid", title="Frequency of resistance mechanisms post-osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/32540409"),
            ],
            figure_refs=["Fig 1 (frequency chart)"],
        ),
    ],
    "e2": [
        EvidenceCard(
            id="ev2a", edge_id="e2",
            claim="MET amplification activates HGF/MET signaling cascade, driving PI3K/AKT and RAS/MAPK independently of EGFR",
            confidence=0.88, confidence_reason="Well-established signaling pathway confirmed in multiple NSCLC cell line models",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Signaling"],
            citations=[
                Citation(id="PMID:17463250", type="pmid", title="MET signaling: principles and functions in development", url="https://pubmed.ncbi.nlm.nih.gov/17463250"),
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
            ],
            figure_refs=["Fig 4A (pathway diagram)", "Fig 5 (phospho-MET Western)"],
        ),
    ],
    "e3": [
        EvidenceCard(
            id="ev3a", edge_id="e3",
            claim="MET-driven bypass activation sustains cell survival and proliferation despite EGFR inhibition",
            confidence=0.85, confidence_reason="Demonstrated in isogenic cell line pairs with and without MET amplification",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Functional"],
            citations=[
                Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/29596911"),
            ],
            figure_refs=["Fig 3 (viability assay)"],
        ),
    ],
    "e4": [
        EvidenceCard(
            id="ev4a", edge_id="e4",
            claim="EGFR C797S mutation prevents osimertinib covalent binding to EGFR, restoring kinase activity",
            confidence=0.95, confidence_reason="Well-characterized structural mechanism confirmed in patient samples and crystal structures",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Structural", "Biopsy"],
            citations=[
                Citation(id="PMID:25939062", type="pmid", title="C797S mediates resistance to third-generation EGFR inhibitors", url="https://pubmed.ncbi.nlm.nih.gov/25939062"),
                Citation(id="PMID:26286086", type="pmid", title="Structural basis of C797S resistance", url="https://pubmed.ncbi.nlm.nih.gov/26286086"),
            ],
            figure_refs=["Fig 4 (crystal structure)", "Fig 2 (binding assay)"],
        ),
    ],
    "e5": [
        EvidenceCard(
            id="ev5a", edge_id="e5",
            claim="C797S in cis with T790M (same allele) renders tumors resistant to all available EGFR TKIs as monotherapy",
            confidence=0.90, confidence_reason="Confirmed in patient-derived cell lines and Ba/F3 models; clinical cases reported",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Structural", "Clinical"],
            citations=[
                Citation(id="PMID:25939062", type="pmid", title="C797S mediates resistance to third-generation EGFR inhibitors", url="https://pubmed.ncbi.nlm.nih.gov/25939062"),
                Citation(id="PMID:27413114", type="pmid", title="Allele-specific mechanisms of acquired resistance to EGFR TKIs", url="https://pubmed.ncbi.nlm.nih.gov/27413114"),
            ],
            figure_refs=["Fig 1 (allele diagram)", "Fig 3 (dose-response)"],
        ),
    ],
    "e6": [
        EvidenceCard(
            id="ev6a", edge_id="e6",
            claim="C797S in trans with T790M (different alleles) may respond to combination of 1st-gen and 3rd-gen EGFR TKIs",
            confidence=0.82, confidence_reason="Demonstrated in Ba/F3 models; limited clinical validation but biologically plausible",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Therapeutic"],
            citations=[
                Citation(id="PMID:27413114", type="pmid", title="Allele-specific mechanisms of acquired resistance to EGFR TKIs", url="https://pubmed.ncbi.nlm.nih.gov/27413114"),
            ],
            figure_refs=["Fig 2 (combination response)"],
        ),
    ],
    "e7": [
        EvidenceCard(
            id="ev7a", edge_id="e7",
            claim="HER2 amplification provides an alternative signaling bypass in osimertinib-resistant tumors",
            confidence=0.78, confidence_reason="Supported by clinical cohort data but fewer independent validations than MET",
            evidence_type=EvidenceType.CLINICAL_COHORT,
            tags=["Human", "Cohort"],
            citations=[
                Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/29596911"),
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
            ],
            figure_refs=["Fig 3 (ERBB2 FISH)"],
        ),
    ],
    "e8": [
        EvidenceCard(
            id="ev8a", edge_id="e8",
            claim="HER2-amplified resistant tumors show increased ERBB2/ERBB3 heterodimerization and downstream PI3K activation",
            confidence=0.75, confidence_reason="Phosphoproteomics data from cell lines; patient-level confirmation limited",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Signaling"],
            citations=[
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
            ],
            figure_refs=["Fig 4 (phospho-ERBB2 blot)"],
        ),
    ],
    "e9": [
        EvidenceCard(
            id="ev9a", edge_id="e9",
            claim="MAPK pathway reactivation via RAS/RAF mutations bypasses EGFR inhibition",
            confidence=0.80, confidence_reason="Multiple cell line studies and some patient biopsy confirmation",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "In Vitro"],
            citations=[
                Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance", url="https://pubmed.ncbi.nlm.nih.gov/31816676"),
            ],
            figure_refs=["Fig 5 (Western blot)"],
        ),
    ],
    "e10": [
        EvidenceCard(
            id="ev10a", edge_id="e10",
            claim="Activating KRAS G12C/D and NRAS Q61K mutations detected in post-osimertinib biopsies drive MAPK reactivation",
            confidence=0.77, confidence_reason="Detected in 3-5% of resistant cases; functional validation in cell lines",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Biopsy", "Genomics"],
            citations=[
                Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance", url="https://pubmed.ncbi.nlm.nih.gov/31816676"),
                Citation(id="PMID:32540409", type="pmid", title="Frequency of resistance mechanisms post-osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/32540409"),
            ],
            figure_refs=["Fig 2 (mutation spectrum)", "Fig 4 (allele frequency)"],
        ),
    ],
    "e11": [
        EvidenceCard(
            id="ev11a", edge_id="e11",
            claim="BRAF V600E mutations identified as rare MAPK-activating resistance mechanism post-osimertinib",
            confidence=0.70, confidence_reason="Reported in case series; functional confirmation via MEK inhibitor sensitivity",
            evidence_type=EvidenceType.CLINICAL_COHORT,
            tags=["Human", "Case Series"],
            citations=[
                Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance", url="https://pubmed.ncbi.nlm.nih.gov/31816676"),
            ],
            figure_refs=["Fig 3 (oncoprint)"],
        ),
    ],
    "e12": [
        EvidenceCard(
            id="ev12a", edge_id="e12",
            claim="Epithelial-mesenchymal transition (EMT) contributes to osimertinib resistance through phenotypic plasticity",
            confidence=0.62, confidence_reason="Primarily cell line evidence; patient biopsy data limited and conflicting",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "In Vitro"],
            citations=[
                Citation(id="PMID:28765329", type="pmid", title="EMT and drug resistance in NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/28765329"),
            ],
            figure_refs=["Fig 2 (immunofluorescence)"],
        ),
    ],
    "e13": [
        EvidenceCard(
            id="ev13a", edge_id="e13",
            claim="Vimentin upregulation and E-cadherin loss are hallmark markers of EMT-mediated resistance in NSCLC cell lines",
            confidence=0.65, confidence_reason="Consistent across multiple cell line studies; limited patient biopsy IHC data",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "IHC", "Markers"],
            citations=[
                Citation(id="PMID:28765329", type="pmid", title="EMT and drug resistance in NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/28765329"),
                Citation(id="PMID:26644174", type="pmid", title="Vimentin as a marker of EMT in cancer", url="https://pubmed.ncbi.nlm.nih.gov/26644174"),
            ],
            figure_refs=["Fig 1 (IF staining)", "Fig 3 (Western blot panel)"],
        ),
    ],
    "e14": [
        EvidenceCard(
            id="ev14a", edge_id="e14",
            claim="Small-cell transformation occurs in ~3-10% of osimertinib-resistant cases, associated with RB1/TP53 loss",
            confidence=0.68, confidence_reason="Patient biopsy confirmed but rare; mechanism overlap with EMT debated",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Biopsy", "Histology"],
            citations=[
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
                Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/29596911"),
            ],
            figure_refs=["Fig 6 (histology H&E)"],
        ),
    ],
    "e15": [
        EvidenceCard(
            id="ev15a", edge_id="e15",
            claim="RB1 loss is a prerequisite for small-cell transformation; biallelic inactivation found in nearly all transformed cases",
            confidence=0.80, confidence_reason="Strong genomic evidence from multiple case series; IHC confirmation",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Genomics", "Biopsy"],
            citations=[
                Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
                Citation(id="PMID:28498782", type="pmid", title="RB1 and TP53 in small-cell transformation of EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/28498782"),
            ],
            figure_refs=["Fig 2 (RB1 IHC)", "Fig 4 (genomic plot)"],
        ),
    ],
    "e16": [
        EvidenceCard(
            id="ev16a", edge_id="e16",
            claim="TP53 mutations co-occur with RB1 loss in small-cell transformed tumors, suggesting dual tumor suppressor inactivation is required",
            confidence=0.78, confidence_reason="Observed in >80% of transformed cases; some retain wild-type TP53 raising questions about necessity",
            evidence_type=EvidenceType.PATIENT_BIOPSY,
            tags=["Human", "Genomics"],
            citations=[
                Citation(id="PMID:28498782", type="pmid", title="RB1 and TP53 in small-cell transformation of EGFR-mutant NSCLC", url="https://pubmed.ncbi.nlm.nih.gov/28498782"),
            ],
            figure_refs=["Fig 3 (co-mutation plot)"],
        ),
    ],
    "e17": [
        EvidenceCard(
            id="ev17a", edge_id="e17",
            claim="MET amplification can cross-activate the MAPK pathway via RAS signaling, creating a dual bypass mechanism",
            confidence=0.55, confidence_reason="Cell line evidence only; co-occurrence in patients reported but causality not established",
            evidence_type=EvidenceType.CELL_LINE,
            tags=["Cell Line", "Cross-talk"],
            citations=[
                Citation(id="PMID:17463250", type="pmid", title="MET signaling: principles and functions in development", url="https://pubmed.ncbi.nlm.nih.gov/17463250"),
                Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance", url="https://pubmed.ncbi.nlm.nih.gov/31816676"),
            ],
            figure_refs=["Fig 6 (phospho-ERK rescue)"],
        ),
    ],
}

# Default evidence for edges without specific data
DEFAULT_EVIDENCE = [
    EvidenceCard(
        id="ev_default", edge_id="",
        claim="Relationship supported by literature evidence",
        confidence=0.70, confidence_reason="General literature support",
        evidence_type=EvidenceType.CELL_LINE,
        tags=["Cell Line"],
        citations=[
            Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib", url="https://pubmed.ncbi.nlm.nih.gov/30923225"),
        ],
    ),
]

DEMO_CONTRADICTIONS: dict[str, list[ContradictionCard]] = {
    "e12": [
        ContradictionCard(
            id="contra1",
            claim_a="EMT is a primary resistance mechanism independent of genetic alterations",
            claim_b="EMT markers are secondary to small-cell transformation and not an independent mechanism",
            reason="Studies used different cell lines and timepoints. EMT-focused studies used short-term resistance models; transformation studies used long-term patient biopsies.",
            citations_a=[Citation(id="PMID:28765329", type="pmid", title="EMT and drug resistance in NSCLC")],
            citations_b=[Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib")],
        ),
    ],
    "e14": [
        ContradictionCard(
            id="contra2",
            claim_a="Small-cell transformation requires both RB1 and TP53 loss as prerequisite",
            claim_b="Some transformation cases retain partial RB1 expression, suggesting additional factors",
            reason="Sample timing differs: early biopsies may catch transitional states. Detection sensitivity for RB1 loss varies by method (IHC vs sequencing).",
            citations_a=[Citation(id="PMID:29596911", type="pmid", title="MET amplification in EGFR-mutant NSCLC")],
            citations_b=[Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib")],
        ),
    ],
    "e9": [
        ContradictionCard(
            id="contra3",
            claim_a="MAPK reactivation is sufficient to drive resistance independently",
            claim_b="MAPK activation is often co-occurring with other mechanisms and may be a passenger",
            reason="Cell line studies show sufficiency; patient data shows frequent co-occurrence with MET amp or C797S, making causality uncertain.",
            citations_a=[Citation(id="PMID:31816676", type="pmid", title="Genomic landscape of osimertinib resistance")],
            citations_b=[Citation(id="PMID:30923225", type="pmid", title="Mechanisms of acquired resistance to osimertinib")],
        ),
    ],
}

# ── Reasoning Traces ───────────────────────────────────────────────────
DEMO_REASONING_TRACES = [
    ReasoningTrace(
        id="rt_met_mapk",
        query="Show paths where MET amplification emerges after osimertinib and leads to MAPK activation",
        hops=[
            ReasoningHop(step=1, entity="Osimertinib", relation="inhibits EGFR", evidence_summary="Third-gen TKI covalently binds C797 in EGFR", evidence_ids=["ev4a"]),
            ReasoningHop(step=2, entity="MET Amplification", relation="bypass activation", evidence_summary="MET gene copy gain detected in 5-26% of resistant biopsies", assumption="Detection by FISH; NGS may differ", evidence_ids=["ev1a", "ev1b"]),
            ReasoningHop(step=3, entity="HGF/MET Signaling", relation="activates downstream", evidence_summary="MET activates PI3K/AKT and RAS/MAPK cascades independently of EGFR", evidence_ids=["ev1a"]),
            ReasoningHop(step=4, entity="MAPK Reactivation", relation="cross-activation", evidence_summary="RAS/RAF/MEK/ERK pathway reactivated via MET→RAS signaling axis", assumption="Cell-line evidence primarily; patient validation limited", evidence_ids=["ev9a"]),
        ],
        conclusion="MET amplification can drive MAPK reactivation through RAS pathway cross-activation, creating a dual bypass mechanism. This suggests combination MET + MEK inhibition may be needed.",
    ),
    ReasoningTrace(
        id="rt_emt_sclc",
        query="Compare evidence for EMT vs small-cell transformation in post-treatment biopsies",
        hops=[
            ReasoningHop(step=1, entity="EMT", relation="phenotypic shift", evidence_summary="Vimentin upregulation and E-cadherin loss observed in resistant cell lines", assumption="Primarily cell-line data", evidence_ids=["ev12a"]),
            ReasoningHop(step=2, entity="Small-Cell Transformation", relation="histological change", evidence_summary="Neuroendocrine differentiation with RB1/TP53 loss in 3-10% of cases", evidence_ids=["ev14a"]),
            ReasoningHop(step=3, entity="Overlap Zone", relation="debated relationship", evidence_summary="Some studies suggest EMT is a precursor to transformation; others treat them as independent", assumption="Temporal relationship unclear"),
        ],
        conclusion="EMT and small-cell transformation may represent a spectrum rather than distinct mechanisms. Key differentiator: RB1/TP53 status. Patient biopsy with IHC + sequencing at multiple timepoints would resolve this.",
    ),
    ReasoningTrace(
        id="rt_c797s_cooccur",
        query="What mechanisms co-occur with C797S?",
        hops=[
            ReasoningHop(step=1, entity="EGFR C797S", relation="primary resistance", evidence_summary="Most common on-target resistance mutation, found in ~20% of cases", evidence_ids=["ev4a"]),
            ReasoningHop(step=2, entity="MET Amplification", relation="co-occurrence", evidence_summary="C797S + MET amp co-detected in ~5% of resistant cases", assumption="Small sample sizes in co-occurrence studies"),
            ReasoningHop(step=3, entity="MAPK Reactivation", relation="co-occurrence", evidence_summary="Rare co-occurrence with KRAS mutations reported", evidence_ids=["ev9a"]),
        ],
        conclusion="C797S primarily occurs alone but can co-occur with MET amplification, suggesting polyclonal resistance. Treatment strategy should consider combination approaches.",
    ),
]

# ── Experiments ────────────────────────────────────────────────────────
DEMO_EXPERIMENTS = [
    ExperimentSuggestion(
        id="exp1",
        title="Serial biopsy scRNA-seq for EMT vs transformation timeline",
        resolves="Whether EMT precedes small-cell transformation or they are independent",
        readouts=["Single-cell transcriptomes at baseline, early resistance, late resistance", "EMT score trajectory", "Neuroendocrine marker emergence timing"],
        rationale="The key uncertainty is temporal: does EMT precede transformation? scRNA-seq at multiple timepoints can capture transitional states that bulk sequencing misses.",
        effort=EffortLevel.HIGH,
        linked_node_ids=["n_emt", "n_sclc", "n_vim", "n_rb1"],
    ),
    ExperimentSuggestion(
        id="exp2",
        title="MET + MEK combination in MET-amplified resistant PDX models",
        resolves="Whether MET→MAPK cross-activation requires dual inhibition",
        readouts=["Tumor volume response curves", "Phospho-ERK levels by IHC", "Survival benefit vs single-agent"],
        rationale="Graph shows MET→MAPK cross-activation edge (confidence 0.55). If confirmed, this changes the combination strategy from MET-only to MET+MEK.",
        effort=EffortLevel.MEDIUM,
        linked_node_ids=["n_met", "n_mapk", "n_ras"],
    ),
    ExperimentSuggestion(
        id="exp3",
        title="C797S cis vs trans allele-specific inhibitor screen",
        resolves="Whether cis and trans C797S configurations respond to different 4th-gen inhibitors",
        readouts=["IC50 curves for candidate compounds", "Selectivity index cis vs trans", "EGFR phosphorylation status"],
        rationale="C797S in cis (same allele as T790M) vs trans has different therapeutic implications. Allele-specific screening identifies the right drug for each configuration.",
        effort=EffortLevel.LOW,
        linked_node_ids=["n_c797s", "n_c797s_cis", "n_c797s_trans"],
    ),
    ExperimentSuggestion(
        id="exp4",
        title="Phosphoproteomics of HER2-amplified resistant tumors",
        resolves="Which downstream pathways are activated by HER2 bypass signaling",
        readouts=["Global phosphoproteome changes", "ERBB2/ERBB3 heterodimerization status", "PI3K vs MAPK pathway activation ratio"],
        rationale="HER2 amplification evidence is moderate (confidence 0.78) but downstream pathway specifics are unclear. This determines whether PI3K or MAPK inhibitors should be combined.",
        effort=EffortLevel.MEDIUM,
        linked_node_ids=["n_her2", "n_her2_signal"],
    ),
]
