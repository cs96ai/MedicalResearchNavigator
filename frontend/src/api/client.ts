import type {
  Investigation,
  GraphData,
  EvidenceResponse,
  ReasoningTrace,
  ExperimentSuggestion,
  ExportBrief,
  SourceConfig,
} from "@/types";

const BASE = import.meta.env.VITE_API_BASE || "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || res.statusText);
  }
  return res.json();
}

export const api = {
  // Investigations
  listInvestigations: () => request<Investigation[]>("/investigations"),

  getInvestigation: (id: string) =>
    request<Investigation>(`/investigations/${id}`),

  createInvestigation: (data: {
    template: string;
    disease: string;
    context: string;
    therapy: string;
    question: string;
  }) =>
    request<Investigation>("/investigations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Ingest
  ingest: (id: string, sources?: SourceConfig) =>
    request<{ status: string; results_count: number; message: string }>(
      `/investigations/${id}/ingest`,
      {
        method: "POST",
        body: JSON.stringify({ sources: sources || {} }),
      }
    ),

  // Graph
  getGraph: (id: string) => request<GraphData>(`/investigations/${id}/graph`),

  // Evidence
  getEvidence: (id: string, params?: { edge_id?: string; node_id?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.edge_id) searchParams.set("edge_id", params.edge_id);
    if (params?.node_id) searchParams.set("node_id", params.node_id);
    const qs = searchParams.toString();
    return request<EvidenceResponse>(
      `/investigations/${id}/evidence${qs ? `?${qs}` : ""}`
    );
  },

  // Reasoning
  reason: (id: string, query: string) =>
    request<ReasoningTrace>(`/investigations/${id}/reason`, {
      method: "POST",
      body: JSON.stringify({ query }),
    }),

  // Experiments
  suggestExperiments: (
    id: string,
    data?: { assays?: string[]; model_types?: string[]; goal?: string }
  ) =>
    request<ExperimentSuggestion[]>(`/investigations/${id}/experiments`, {
      method: "POST",
      body: JSON.stringify(data || {}),
    }),

  // Export
  exportBrief: (id: string) =>
    request<ExportBrief>(`/investigations/${id}/export`),
};
