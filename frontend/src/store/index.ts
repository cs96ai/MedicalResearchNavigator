import { create } from "zustand";

interface AppState {
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  focusMode: boolean;
  sidebarCollapsed: boolean;
  evidenceDrawerOpen: boolean;
  activeWorkspaceTab: "reasoning" | "notes" | "queries" | "experiments";

  setSelectedNode: (id: string | null) => void;
  setSelectedEdge: (id: string | null) => void;
  toggleFocusMode: () => void;
  toggleSidebar: () => void;
  setEvidenceDrawerOpen: (open: boolean) => void;
  setActiveWorkspaceTab: (tab: "reasoning" | "notes" | "queries" | "experiments") => void;
  clearSelection: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedNodeId: null,
  selectedEdgeId: null,
  focusMode: false,
  sidebarCollapsed: false,
  evidenceDrawerOpen: true,
  activeWorkspaceTab: "reasoning",

  setSelectedNode: (id) =>
    set({ selectedNodeId: id, selectedEdgeId: null, evidenceDrawerOpen: true }),
  setSelectedEdge: (id) =>
    set({ selectedEdgeId: id, selectedNodeId: null, evidenceDrawerOpen: true }),
  toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setEvidenceDrawerOpen: (open) => set({ evidenceDrawerOpen: open }),
  setActiveWorkspaceTab: (tab) => set({ activeWorkspaceTab: tab }),
  clearSelection: () =>
    set({ selectedNodeId: null, selectedEdgeId: null }),
}));
