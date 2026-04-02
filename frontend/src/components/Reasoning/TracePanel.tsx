import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Brain, AlertCircle, ChevronRight } from "lucide-react";
import { api } from "@/api/client";
import type { ReasoningTrace, ReasoningHop } from "@/types";

function HopCard({ hop, isLast }: { hop: ReasoningHop; isLast: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-[9px] font-bold text-accent">
          {hop.step}
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-1" />}
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold text-text-primary">{hop.entity}</span>
          <ChevronRight className="w-3 h-3 text-text-muted" />
          <span className="text-[10px] text-accent">{hop.relation}</span>
        </div>
        <p className="text-[10px] text-text-secondary leading-relaxed">
          {hop.evidence_summary}
        </p>
        {hop.assumption && (
          <div className="flex items-start gap-1.5 mt-1.5">
            <AlertCircle className="w-3 h-3 text-warning mt-0.5 shrink-0" />
            <p className="text-[9px] text-warning/80 italic">{hop.assumption}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function TracePanel({ investigationId }: { investigationId: string }) {
  const [query, setQuery] = useState("");
  const [traces, setTraces] = useState<ReasoningTrace[]>([]);

  const mutation = useMutation({
    mutationFn: (q: string) => api.reason(investigationId, q),
    onSuccess: (trace) => {
      setTraces((prev) => [trace, ...prev]);
      setQuery("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      mutation.mutate(query.trim());
    }
  };

  const exampleQueries = [
    "Show paths where MET amplification leads to MAPK activation",
    "Compare evidence for EMT vs small-cell transformation",
    "What mechanisms co-occur with C797S?",
  ];

  return (
    <div className="h-full flex flex-col">
      <form onSubmit={handleSubmit} className="p-3 border-b border-border">
        <div className="relative">
          <Brain className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a reasoning question..."
            className="w-full bg-bg-tertiary border border-border rounded-md pl-9 pr-10 py-2 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors"
          />
          <button
            type="submit"
            disabled={mutation.isPending || !query.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-accent hover:text-accent-hover disabled:text-text-muted transition-colors"
          >
            {mutation.isPending ? (
              <div className="w-3.5 h-3.5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {traces.length === 0 && (
          <div className="mt-2 space-y-1">
            <p className="text-[9px] uppercase tracking-wider text-text-muted font-medium">
              Try asking
            </p>
            {exampleQueries.map((eq) => (
              <button
                key={eq}
                type="button"
                onClick={() => setQuery(eq)}
                className="block w-full text-left text-[10px] text-text-secondary hover:text-accent px-2 py-1 rounded hover:bg-accent-muted transition-colors"
              >
                "{eq}"
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <AnimatePresence mode="popLayout">
          {traces.map((trace) => (
            <motion.div
              key={trace.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-bg-tertiary border border-border rounded-lg p-3 space-y-3"
            >
              <div className="flex items-start gap-2">
                <Brain className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                <p className="text-[10px] text-text-secondary italic">"{trace.query}"</p>
              </div>

              <div className="space-y-0">
                {trace.hops.map((hop, i) => (
                  <HopCard
                    key={hop.step}
                    hop={hop}
                    isLast={i === trace.hops.length - 1}
                  />
                ))}
              </div>

              {trace.conclusion && (
                <div className="bg-accent-muted border border-accent/20 rounded-md p-2.5">
                  <p className="text-[9px] uppercase tracking-wider text-accent font-medium mb-1">
                    Conclusion
                  </p>
                  <p className="text-[10px] text-text-primary leading-relaxed">
                    {trace.conclusion}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
