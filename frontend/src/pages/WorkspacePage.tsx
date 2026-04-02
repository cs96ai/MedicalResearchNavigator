import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, PanelRightOpen } from "lucide-react";
import { Panel, Group, Separator } from "react-resizable-panels";
import { api } from "@/api/client";
import { useAppStore } from "@/store";
import { cn } from "@/lib/utils";
import { GraphCanvas } from "@/components/Graph/GraphCanvas";
import { EvidenceDrawer } from "@/components/Evidence/EvidenceDrawer";
import { TracePanel } from "@/components/Reasoning/TracePanel";
import { ExperimentPlanner } from "@/components/Experiments/ExperimentPlanner";

function ResizeHandle({ className }: { className?: string }) {
  return (
    <Separator
      className={cn(
        "group relative flex items-center justify-center",
        "w-[7px] hover:w-[7px]",
        "bg-transparent hover:bg-accent/10 active:bg-accent/20",
        "transition-colors duration-150",
        className
      )}
    >
      <div className="w-px h-8 bg-border group-hover:bg-accent/50 group-active:bg-accent transition-colors rounded-full" />
    </Separator>
  );
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const focusMode = useAppStore((s) => s.focusMode);
  const evidenceDrawerOpen = useAppStore((s) => s.evidenceDrawerOpen);
  const setEvidenceDrawerOpen = useAppStore((s) => s.setEvidenceDrawerOpen);
  const activeTab = useAppStore((s) => s.activeWorkspaceTab);
  const setActiveTab = useAppStore((s) => s.setActiveWorkspaceTab);
  const toggleFocusMode = useAppStore((s) => s.toggleFocusMode);
  const clearSelection = useAppStore((s) => s.clearSelection);

  const { data: investigation } = useQuery({
    queryKey: ["investigation", id],
    queryFn: () => api.getInvestigation(id!),
    enabled: !!id,
  });

  const { data: graphData, isLoading: graphLoading } = useQuery({
    queryKey: ["graph", id],
    queryFn: () => api.getGraph(id!),
    enabled: !!id,
  });

  // ── Keyboard shortcuts ────────────────────────────────────────────
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't capture when typing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      // Escape: clear selection or exit focus mode
      if (e.key === "Escape") {
        if (focusMode) {
          toggleFocusMode();
        } else {
          clearSelection();
        }
        return;
      }

      // E: toggle evidence drawer
      if (e.key === "e" && !e.metaKey && !e.ctrlKey) {
        setEvidenceDrawerOpen(!evidenceDrawerOpen);
        return;
      }

      // F: toggle focus mode
      if (e.key === "f" && !e.metaKey && !e.ctrlKey) {
        toggleFocusMode();
        return;
      }

      // 1-4: switch workspace tabs
      if (e.key >= "1" && e.key <= "4" && !e.metaKey && !e.ctrlKey) {
        const tabs = ["reasoning", "experiments", "notes", "queries"] as const;
        const idx = parseInt(e.key) - 1;
        if (idx < tabs.length) {
          setActiveTab(tabs[idx]);
        }
        return;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusMode, evidenceDrawerOpen, toggleFocusMode, clearSelection, setEvidenceDrawerOpen, setActiveTab]);

  if (!id) return null;

  const tabs = [
    { key: "reasoning" as const, label: "Reasoning Trace", shortcut: "1" },
    { key: "experiments" as const, label: "Experiments", shortcut: "2" },
    { key: "notes" as const, label: "Notes", shortcut: "3" },
    { key: "queries" as const, label: "Queries", shortcut: "4" },
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Summary bar */}
      {investigation && graphData && !focusMode && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-2 border-b border-border bg-bg-secondary flex items-center gap-4 text-[10px] shrink-0"
        >
          <span className="text-text-secondary font-medium">
            {investigation.disease} · {investigation.context} · {investigation.therapy}
          </span>
          <span className="text-border">|</span>
          <div className="flex items-center gap-1.5 text-accent">
            <Activity className="w-3 h-3" />
            <span>{graphData.clusters.length} mechanism families</span>
          </div>
          {investigation.strongest_support.length > 0 && (
            <>
              <span className="text-border">|</span>
              <span className="text-success">
                Strongest: {investigation.strongest_support.join(", ")}
              </span>
            </>
          )}
          {investigation.highest_conflict && (
            <>
              <span className="text-border">|</span>
              <div className="flex items-center gap-1 text-danger">
                <AlertTriangle className="w-3 h-3" />
                <span>Conflict: {investigation.highest_conflict}</span>
              </div>
            </>
          )}
          <div className="ml-auto flex items-center gap-2 text-text-muted">
            <kbd className="px-1 py-0.5 text-[8px] bg-bg-tertiary border border-border rounded">F</kbd>
            <span>Focus</span>
            <kbd className="px-1 py-0.5 text-[8px] bg-bg-tertiary border border-border rounded ml-2">E</kbd>
            <span>Evidence</span>
            <kbd className="px-1 py-0.5 text-[8px] bg-bg-tertiary border border-border rounded ml-2">Esc</kbd>
            <span>Clear</span>
          </div>
        </motion.div>
      )}

      {/* Main workspace — resizable panels */}
      <div className="flex-1 overflow-hidden">
        {focusMode ? (
          /* Focus mode: graph only, full width */
          <div className="h-full">
            {graphLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
              </div>
            ) : graphData ? (
              <GraphCanvas graphData={graphData} />
            ) : (
              <div className="flex items-center justify-center h-full text-text-muted text-xs">
                No graph data available
              </div>
            )}
          </div>
        ) : (
          /* Normal mode: 3 resizable panels */
          <Group orientation="horizontal">
            {/* Left: Graph canvas */}
            <Panel id="graph" defaultSize={55} minSize={30}>
              <div className="h-full">
                {graphLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                  </div>
                ) : graphData ? (
                  <GraphCanvas graphData={graphData} />
                ) : (
                  <div className="flex items-center justify-center h-full text-text-muted text-xs">
                    No graph data available
                  </div>
                )}
              </div>
            </Panel>

            <ResizeHandle />

            {/* Center: Reasoning / Notes / Queries / Experiments */}
            <Panel id="center" defaultSize={25} minSize={15}>
              <div className="h-full bg-bg-secondary flex flex-col">
                <div className="flex border-b border-border shrink-0">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        "flex-1 px-2 py-2.5 text-[10px] font-medium transition-colors relative",
                        activeTab === tab.key
                          ? "text-accent border-b-2 border-accent"
                          : "text-text-muted hover:text-text-secondary"
                      )}
                    >
                      {tab.label}
                      <span className="ml-1 text-[8px] text-text-muted opacity-60">
                        {tab.shortcut}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-hidden">
                  {activeTab === "reasoning" && <TracePanel investigationId={id} />}
                  {activeTab === "experiments" && (
                    <ExperimentPlanner investigationId={id} />
                  )}
                  {activeTab === "notes" && (
                    <div className="p-4">
                      <textarea
                        placeholder="Add investigation notes..."
                        className="w-full h-48 bg-bg-tertiary border border-border rounded-md px-3 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors resize-none"
                      />
                    </div>
                  )}
                  {activeTab === "queries" && (
                    <div className="p-4 text-xs text-text-muted text-center">
                      <p className="mt-8">Saved queries will appear here</p>
                    </div>
                  )}
                </div>
              </div>
            </Panel>

            <ResizeHandle />

            {/* Right: Evidence Drawer */}
            {evidenceDrawerOpen ? (
              <Panel id="evidence" defaultSize={20} minSize={12}>
                <EvidenceDrawer investigationId={id} />
              </Panel>
            ) : (
              <Panel id="evidence-collapsed" defaultSize={2} minSize={2} maxSize={2}>
                <button
                  onClick={() => setEvidenceDrawerOpen(true)}
                  className="w-full h-full border-l border-border bg-bg-secondary flex items-center justify-center hover:bg-bg-hover transition-colors"
                >
                  <PanelRightOpen className="w-3.5 h-3.5 text-text-muted" />
                </button>
              </Panel>
            )}
          </Group>
        )}
      </div>
    </div>
  );
}
