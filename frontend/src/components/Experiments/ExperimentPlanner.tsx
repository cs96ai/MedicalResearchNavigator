import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Beaker, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { api } from "@/api/client";
import { cn, effortColor } from "@/lib/utils";
import type { ExperimentSuggestion } from "@/types";

function ExperimentCard({ exp }: { exp: ExperimentSuggestion }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-bg-tertiary border border-border rounded-lg overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 p-3 text-left hover:bg-bg-hover transition-colors"
      >
        <Beaker className="w-4 h-4 text-accent mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-text-primary">{exp.title}</p>
          <p className="text-[10px] text-text-secondary mt-0.5">{exp.resolves}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span
              className={cn(
                "px-1.5 py-0.5 text-[9px] font-medium rounded capitalize",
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
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5 text-text-muted shrink-0" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
        )}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-2 border-t border-border pt-2">
              <div>
                <p className="text-[9px] uppercase tracking-wider text-text-muted font-medium mb-1">
                  Expected Readouts
                </p>
                <ul className="space-y-0.5">
                  {exp.readouts.map((r, i) => (
                    <li key={i} className="text-[10px] text-text-secondary flex items-start gap-1.5">
                      <span className="text-accent mt-0.5">·</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[9px] uppercase tracking-wider text-text-muted font-medium mb-1">
                  Rationale
                </p>
                <p className="text-[10px] text-text-secondary leading-relaxed">
                  {exp.rationale}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function ExperimentPlanner({ investigationId }: { investigationId: string }) {
  const [experiments, setExperiments] = useState<ExperimentSuggestion[]>([]);

  const mutation = useMutation({
    mutationFn: () => api.suggestExperiments(investigationId),
    onSuccess: (data) => setExperiments(data),
  });

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-border">
        <button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50"
        >
          {mutation.isPending ? (
            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Zap className="w-3.5 h-3.5" />
          )}
          Plan Experiments
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {experiments.length === 0 && !mutation.isPending && (
          <div className="flex flex-col items-center justify-center h-32 text-text-muted text-xs text-center">
            <Beaker className="w-6 h-6 mb-2 opacity-40" />
            Click "Plan Experiments" to generate suggestions based on graph gaps
          </div>
        )}

        <AnimatePresence mode="popLayout">
          {experiments.map((exp) => (
            <ExperimentCard key={exp.id} exp={exp} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
