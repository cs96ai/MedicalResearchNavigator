# Hypothesis Navigator

A scientific reasoning workspace for exploring drug resistance mechanisms, with an interactive knowledge graph as the primary artifact and evidence traceability as a first-class UI concern.

## Demo Scenario

Pre-loaded with an NSCLC / EGFR-mutant / Osimertinib resistance investigation featuring:
- **6 mechanism families**: MET amplification, EGFR C797S, HER2 amplification, MAPK reactivation, EMT, Small-cell transformation
- **Evidence cards** with confidence scores, citations, and figure references
- **Contradiction analysis** explaining why studies disagree
- **Multi-hop reasoning traces** linking entities through evidence-backed paths
- **Experiment suggestions** ranked by effort and linked to graph gaps

## Quick Start

### Backend (FastAPI)

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend (Vite + React)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## Architecture

### Backend (`backend/`)
- **FastAPI** with in-memory store + demo seed data
- Endpoints: investigations CRUD, graph, evidence, reasoning, experiments, export
- All data models in `app/models.py`, demo data in `app/seed_data.py`

### Frontend (`frontend/`)
- **Vite + React + TypeScript + Tailwind CSS v4**
- **ReactFlow** for interactive knowledge graph
- **React Query** for data fetching, **Zustand** for UI state
- **Framer Motion** for animations

### Key Screens
1. **Investigations List** — Create/browse research investigations
2. **Workspace** — Graph canvas + reasoning trace + evidence drawer (3-panel layout)
3. **Evidence Sources** — Configure data sources and evidence type weighting
4. **Export Brief** — Preview and download investigation summary as Markdown

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/investigations` | Create investigation |
| GET | `/investigations` | List all |
| GET | `/investigations/{id}` | Get one |
| POST | `/investigations/{id}/ingest` | Run ingestion pipeline |
| GET | `/investigations/{id}/graph` | Get graph data |
| GET | `/investigations/{id}/evidence` | Get evidence cards |
| POST | `/investigations/{id}/reason` | Multi-hop reasoning |
| POST | `/investigations/{id}/experiments` | Suggest experiments |
| GET | `/investigations/{id}/export` | Export brief |
