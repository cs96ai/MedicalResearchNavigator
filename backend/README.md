# Hypothesis Navigator — Backend

A FastAPI backend for the Hypothesis Navigator proof-of-concept application. This service provides APIs for scientific hypothesis exploration, evidence retrieval, reasoning, and experiment suggestion.

## Tech Stack

- **FastAPI** — async Python web framework
- **Pydantic** — data validation and settings management
- **OpenAI** — GPT-4o-mini powered multi-hop reasoning over the knowledge graph
- **Uvicorn** — ASGI server

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── config.py          # Pydantic settings (loads from .env)
│   ├── main.py            # FastAPI app, all API endpoints
│   ├── models.py          # Pydantic data models
│   └── seed_data.py       # Demo graph, evidence, reasoning traces
├── .env                   # Environment variables (not committed)
├── .gitignore
├── requirements.txt
└── README.md
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/investigations` | List all investigations |
| `POST` | `/investigations` | Create a new investigation |
| `GET` | `/investigations/{id}` | Get investigation details |
| `POST` | `/investigations/{id}/ingest` | Ingest evidence sources |
| `GET` | `/investigations/{id}/graph` | Get knowledge graph |
| `GET` | `/investigations/{id}/evidence` | Get evidence cards (by node or edge) |
| `POST` | `/investigations/{id}/reason` | Ask a reasoning question (OpenAI-powered) |
| `POST` | `/investigations/{id}/experiments` | Get experiment suggestions |
| `GET` | `/investigations/{id}/export` | Export investigation brief |

## Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

## Environment Variables

Create a `.env` file in the backend root:

```env
DATABASE_URL=sqlite+aiosqlite:///./benchsci.db
ENV=demo
OPENAI_API_KEY=sk-your-key-here
```

The `OPENAI_API_KEY` enables dynamic reasoning via GPT-4o-mini. If omitted, the reasoning endpoint falls back to pre-authored demo traces.

## Running

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

## Notes

- This is a proof-of-concept. All data is in-memory (no persistent database).
- The seed data models NSCLC/EGFR-mutant/Osimertinib resistance with 17 nodes, 17 edges, and curated evidence cards.
- In a production system, the ingest endpoint would query PubMed, ClinicalTrials.gov, and OpenTargets, then use NLP to extract claims and build the knowledge graph dynamically.
