import { useState } from "react";
import { Search, Download, Maximize2, Minimize2, Loader2 } from "lucide-react";
import { useAppStore } from "@/store";
import { useLocation } from "react-router-dom";
import { api } from "@/api/client";
import { generateInvestigationPdf } from "@/lib/exportPdf";

export function TopBar({ title }: { title?: string }) {
  const focusMode = useAppStore((s) => s.focusMode);
  const toggleFocusMode = useAppStore((s) => s.toggleFocusMode);
  const location = useLocation();
  const isWorkspace = location.pathname.includes("/workspace/");
  const [exporting, setExporting] = useState(false);

  const handleExportPdf = async () => {
    const match = location.pathname.match(/\/workspace\/(.+)/);
    if (!match) return;
    const invId = match[1];

    setExporting(true);
    try {
      const [investigation, graphData, brief] = await Promise.all([
        api.getInvestigation(invId),
        api.getGraph(invId),
        api.exportBrief(invId),
      ]);
      await generateInvestigationPdf(investigation, graphData, brief);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-bg-secondary shrink-0 z-50">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold tracking-tight text-accent">
          Hypothesis Navigator
        </span>
        {title && (
          <>
            <span className="text-text-muted">/</span>
            <span className="text-sm text-text-secondary truncate max-w-[300px]">
              {title}
            </span>
          </>
        )}
      </div>

      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
          <input
            type="text"
            placeholder="Search: genes, drugs, mechanisms, papers"
            className="w-full bg-bg-tertiary border border-border rounded-md pl-9 pr-3 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isWorkspace && (
          <button
            onClick={toggleFocusMode}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-text-secondary hover:text-text-primary bg-bg-tertiary border border-border rounded-md hover:border-border-light transition-colors"
          >
            {focusMode ? (
              <Minimize2 className="w-3 h-3" />
            ) : (
              <Maximize2 className="w-3 h-3" />
            )}
            {focusMode ? "Exit Focus" : "Focus"}
          </button>
        )}
        <span className="px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider bg-accent-muted text-accent rounded">
          Demo
        </span>
        <button
          onClick={handleExportPdf}
          disabled={exporting || !isWorkspace}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent hover:bg-accent-hover text-white rounded-md transition-colors disabled:opacity-50"
        >
          {exporting ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Download className="w-3 h-3" />
          )}
          {exporting ? "Exporting…" : "Export Brief"}
        </button>
        <div className="w-7 h-7 rounded-full bg-accent/30 border border-accent/50 flex items-center justify-center text-[10px] font-semibold text-accent">
          RS
        </div>
      </div>
    </header>
  );
}
