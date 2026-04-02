import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle, FileText, ExternalLink } from "lucide-react";
import { api } from "@/api/client";
import { useAppStore } from "@/store";
import { cn, confidenceColor, confidenceBg, evidenceTypeLabel } from "@/lib/utils";
import type { EvidenceCard, ContradictionCard } from "@/types";
import { useState } from "react";

function ConfidenceMeter({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-bg-primary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className={cn(
            "h-full rounded-full",
            value >= 0.85 ? "bg-success" : value >= 0.7 ? "bg-warning" : "bg-danger"
          )}
        />
      </div>
      <span className={cn("text-[10px] font-mono font-medium", confidenceColor(value))}>
        {pct}%
      </span>
    </div>
  );
}

function EvidenceCardComponent({ card }: { card: EvidenceCard }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-3 bg-bg-tertiary border border-border rounded-lg space-y-2"
    >
      <p className="text-xs text-text-primary leading-relaxed">{card.claim}</p>

      <ConfidenceMeter value={card.confidence} />

      {card.confidence_reason && (
        <p className="text-[10px] text-text-muted italic">{card.confidence_reason}</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        <span
          className={cn(
            "px-1.5 py-0.5 text-[9px] font-medium rounded",
            confidenceBg(card.confidence),
            confidenceColor(card.confidence)
          )}
        >
          {evidenceTypeLabel(card.evidence_type)}
        </span>
        {card.tags.map((tag) => (
          <span
            key={tag}
            className="px-1.5 py-0.5 text-[9px] font-medium rounded bg-bg-hover text-text-secondary"
          >
            {tag}
          </span>
        ))}
      </div>

      {card.citations.length > 0 && (
        <div className="space-y-1">
          <p className="text-[9px] uppercase tracking-wider text-text-muted font-medium">
            Citations
          </p>
          {card.citations.map((c) => (
            <a
              key={c.id}
              href={c.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-1.5 text-[10px] text-info hover:text-accent transition-colors"
            >
              <FileText className="w-3 h-3 mt-0.5 shrink-0" />
              <span>
                {c.id} — {c.title}
              </span>
              <ExternalLink className="w-2.5 h-2.5 mt-0.5 shrink-0" />
            </a>
          ))}
        </div>
      )}

      {card.figure_refs.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {card.figure_refs.map((fig, i) => (
            <span
              key={i}
              className="px-1.5 py-0.5 text-[9px] bg-accent-muted text-accent rounded"
            >
              {fig}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function ContradictionCardComponent({ card }: { card: ContradictionCard }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-3 bg-danger/5 border border-danger/20 rounded-lg space-y-2"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-danger mt-0.5 shrink-0" />
        <div className="space-y-1.5">
          <p className="text-[10px] text-text-primary">
            <span className="text-success font-medium">A: </span>
            {card.claim_a}
          </p>
          <p className="text-[10px] text-text-primary">
            <span className="text-danger font-medium">B: </span>
            {card.claim_b}
          </p>
        </div>
      </div>
      <div className="pl-5">
        <p className="text-[9px] uppercase tracking-wider text-text-muted font-medium mb-1">
          Why they differ
        </p>
        <p className="text-[10px] text-text-secondary leading-relaxed">{card.reason}</p>
      </div>
    </motion.div>
  );
}

export function EvidenceDrawer({ investigationId }: { investigationId: string }) {
  const selectedEdgeId = useAppStore((s) => s.selectedEdgeId);
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const setOpen = useAppStore((s) => s.setEvidenceDrawerOpen);
  const [tab, setTab] = useState<"evidence" | "contradictions">("evidence");

  const hasSelection = selectedEdgeId || selectedNodeId;

  const { data, isLoading } = useQuery({
    queryKey: ["evidence", investigationId, selectedEdgeId, selectedNodeId],
    queryFn: () =>
      api.getEvidence(investigationId, {
        edge_id: selectedEdgeId || undefined,
        node_id: selectedNodeId || undefined,
      }),
    enabled: !!hasSelection,
  });

  return (
    <div className="h-full border-l border-border bg-bg-secondary overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border shrink-0">
        <h3 className="text-xs font-semibold text-text-primary">Evidence</h3>
        <button
          onClick={() => setOpen(false)}
          className="p-1 text-text-muted hover:text-text-secondary transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex border-b border-border shrink-0">
        <button
          onClick={() => setTab("evidence")}
          className={cn(
            "flex-1 px-3 py-2 text-[10px] font-medium uppercase tracking-wider transition-colors",
            tab === "evidence"
              ? "text-accent border-b-2 border-accent"
              : "text-text-muted hover:text-text-secondary"
          )}
        >
          Evidence {data?.evidence?.length ? `(${data.evidence.length})` : ""}
        </button>
        <button
          onClick={() => setTab("contradictions")}
          className={cn(
            "flex-1 px-3 py-2 text-[10px] font-medium uppercase tracking-wider transition-colors",
            tab === "contradictions"
              ? "text-danger border-b-2 border-danger"
              : "text-text-muted hover:text-text-secondary"
          )}
        >
          Conflicts{" "}
          {data?.contradictions?.length ? `(${data.contradictions.length})` : ""}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {!hasSelection && (
          <div className="flex items-center justify-center h-32 text-text-muted text-xs">
            Click a node or edge to view evidence
          </div>
        )}

        {isLoading && (
          <div className="flex items-center justify-center h-32">
            <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          </div>
        )}

        {data && tab === "evidence" && (
          <AnimatePresence mode="popLayout">
            {data.evidence.map((card) => (
              <EvidenceCardComponent key={card.id} card={card} />
            ))}
            {data.evidence.length === 0 && (
              <p className="text-xs text-text-muted text-center py-8">
                No evidence cards for this selection
              </p>
            )}
          </AnimatePresence>
        )}

        {data && tab === "contradictions" && (
          <AnimatePresence mode="popLayout">
            {data.contradictions.map((card) => (
              <ContradictionCardComponent key={card.id} card={card} />
            ))}
            {data.contradictions.length === 0 && (
              <p className="text-xs text-text-muted text-center py-8">
                No contradictions for this selection
              </p>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
