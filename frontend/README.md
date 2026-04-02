# Hypothesis Navigator — Frontend

A React + TypeScript frontend for the Hypothesis Navigator proof-of-concept application. This is an interactive scientific reasoning workspace for exploring drug resistance hypotheses through knowledge graphs, evidence cards, and structured exports.

## Tech Stack

- **React 19** + **TypeScript** — UI framework
- **Vite** — build tool and dev server
- **Tailwind CSS v4** — utility-first styling with custom dark theme
- **React Flow** (`@xyflow/react`) — interactive knowledge graph visualization
- **Dagre** — automatic directed-graph layout
- **Zustand** — lightweight global state management
- **React Query** (`@tanstack/react-query`) — server state and caching
- **React Router** — client-side routing
- **Framer Motion** — animations and transitions
- **Lucide React** — icon library
- **React Resizable Panels** — draggable panel layout in workspace

## Project Structure

```
frontend/src/
├── api/
│   └── client.ts              # Typed API client for backend
├── components/
│   ├── AppShell/
│   │   ├── TopBar.tsx          # Header with search, focus mode, export
│   │   └── Sidebar.tsx         # Navigation sidebar
│   ├── Evidence/
│   │   └── EvidenceDrawer.tsx  # Evidence cards + conflicts panel
│   ├── Experiments/
│   │   └── ExperimentPlanner.tsx
│   ├── Graph/
│   │   └── GraphCanvas.tsx     # Knowledge graph with dagre layout + legend
│   └── Reasoning/
│       └── TracePanel.tsx      # Multi-hop reasoning (OpenAI-powered)
├── lib/
│   └── utils.ts                # Styling and formatting helpers
├── pages/
│   ├── InvestigationsPage.tsx   # List + create investigations
│   ├── WorkspacePage.tsx        # Main workspace (graph + panels)
│   ├── SourcesPage.tsx          # Evidence source configuration
│   └── ExportPage.tsx           # Export investigation brief
├── store/
│   └── index.ts                # Zustand store (selection, UI state)
├── types/
│   └── index.ts                # TypeScript interfaces
├── WalkThrough/
│   └── walkthrough_script.md   # Video demo script
├── App.tsx                     # Router + app shell layout
├── main.tsx                    # Entry point (providers)
└── index.css                   # Tailwind + dark theme custom properties
```

## Setup

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies API requests to the backend at `http://localhost:8000`.

## Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Investigations | List and create investigations |
| `/workspace/:id` | Workspace | Knowledge graph + evidence + reasoning |
| `/sources` | Evidence Sources | Configure data sources and filters |
| `/export` | Export | Generate and download investigation brief |

## Keyboard Shortcuts (Workspace)

| Key | Action |
|-----|--------|
| `F` | Toggle focus mode (graph only) |
| `E` | Toggle evidence drawer |
| `Esc` | Clear selection / exit focus |
| `1-4` | Switch workspace tabs |

## Backend

This frontend requires the [Hypothesis Navigator Backend](https://github.com/cs96ai/HypothesisNavigator-backend) running on port 8000. See the backend README for setup instructions.
