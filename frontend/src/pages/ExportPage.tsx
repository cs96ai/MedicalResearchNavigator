import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  FileOutput,
  Download,
  Copy,
  Check,
  FileText,
  AlertTriangle,
  Beaker,
  Activity,
} from "lucide-react";
import { api } from "@/api/client";
import { cn, confidenceColor, effortColor } from "@/lib/utils";

export function ExportPage() {
  const [copied, setCopied] = useState(false);

  const { data: investigations } = useQuery({
    queryKey: ["investigations"],
    queryFn: api.listInvestigations,
  });

  const firstInv = investigations?.[0];

  const { data: brief, isLoading } = useQuery({
    queryKey: ["export", firstInv?.id],
    queryFn: () => api.exportBrief(firstInv!.id),
    enabled: !!firstInv,
  });

  const handleCopy = () => {
    if (brief?.markdown) {
      navigator.clipboard.writeText(brief.markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (brief?.markdown) {
      const blob = new Blob([brief.markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `investigation-brief-${brief.investigation_id}.md`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-text-primary">
              Export Brief
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Preview and export your investigation findings
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              disabled={!brief}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary bg-bg-tertiary border border-border rounded-md hover:border-border-light transition-colors disabled:opacity-50"
            >
              {copied ? (
                <Check className="w-3 h-3 text-success" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              {copied ? "Copied" : "Copy Markdown"}
            </button>
            <button
              onClick={handleDownload}
              disabled={!brief}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent hover:bg-accent-hover text-white rounded-md transition-colors disabled:opacity-50"
            >
              <Download className="w-3 h-3" />
              Download .md
            </button>
          </div>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
          </div>
        )}

        {!firstInv && !isLoading && (
          <div className="flex flex-col items-center justify-center h-48 text-text-muted">
            <FileOutput className="w-8 h-8 mb-3 opacity-40" />
            <p className="text-sm">No investigations to export</p>
            <p className="text-xs mt-1">Create an investigation first</p>
          </div>
        )}

        {brief && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Summary Card */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h2 className="text-sm font-semibold text-text-primary mb-2">
                {brief.title}
              </h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                {brief.summary}
              </p>
            </div>

            {/* Top Mechanisms */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-accent" />
                Top Mechanisms ({brief.top_mechanisms.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {brief.top_mechanisms.map((m) => (
                  <span
                    key={m}
                    className="px-2.5 py-1 text-[10px] font-medium bg-accent-muted text-accent rounded-md"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Strongest Evidence */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-success" />
                Strongest Evidence
              </h3>
              <div className="space-y-3">
                {brief.strongest_evidence.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 bg-bg-tertiary border border-border rounded-md"
                  >
                    <p className="text-xs text-text-primary mb-1.5">
                      {ev.claim}
                    </p>
                    <div className="flex items-center gap-3 text-[10px]">
                      <span className={confidenceColor(ev.confidence)}>
                        {Math.round(ev.confidence * 100)}% confidence
                      </span>
                      <span className="text-text-muted">
                        {ev.citations.length} citations
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Contradictions */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-danger" />
                Key Contradictions ({brief.contradictions.length})
              </h3>
              <div className="space-y-3">
                {brief.contradictions.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 bg-danger/5 border border-danger/20 rounded-md"
                  >
                    <div className="space-y-1 mb-2">
                      <p className="text-[10px] text-text-primary">
                        <span className="text-success font-medium">A: </span>
                        {c.claim_a}
                      </p>
                      <p className="text-[10px] text-text-primary">
                        <span className="text-danger font-medium">B: </span>
                        {c.claim_b}
                      </p>
                    </div>
                    <p className="text-[10px] text-text-secondary italic">
                      {c.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Experiments */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
                <Beaker className="w-3.5 h-3.5 text-accent" />
                Recommended Experiments
              </h3>
              <div className="space-y-3">
                {brief.next_experiments.map((exp, i) => (
                  <div
                    key={exp.id}
                    className="p-3 bg-bg-tertiary border border-border rounded-md"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] font-bold text-accent mt-0.5">
                        {i + 1}.
                      </span>
                      <div>
                        <p className="text-xs font-medium text-text-primary">
                          {exp.title}
                        </p>
                        <p className="text-[10px] text-text-secondary mt-0.5">
                          {exp.resolves}
                        </p>
                        <span
                          className={cn(
                            "inline-block mt-1 px-1.5 py-0.5 text-[9px] font-medium rounded capitalize",
                            effortColor(exp.effort),
                            exp.effort === "low"
                              ? "bg-success/10"
                              : exp.effort === "medium"
                              ? "bg-warning/10"
                              : "bg-danger/10"
                          )}
                        >
                          {exp.effort} effort
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Raw Markdown Preview */}
            <div className="bg-bg-secondary border border-border rounded-lg p-5">
              <h3 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3">
                Markdown Preview
              </h3>
              <pre className="text-[10px] text-text-secondary leading-relaxed whitespace-pre-wrap font-mono bg-bg-tertiary border border-border rounded-md p-4 max-h-96 overflow-y-auto">
                {brief.markdown}
              </pre>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
