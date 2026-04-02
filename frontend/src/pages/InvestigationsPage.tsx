import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  FlaskConical,
  X,
  ChevronRight,
  Activity,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { api } from "@/api/client";
import { cn, formatDate } from "@/lib/utils";
import type { Investigation, InvestigationTemplate } from "@/types";

const TEMPLATES: { value: InvestigationTemplate; label: string; desc: string }[] = [
  {
    value: "drug_resistance",
    label: "Drug Resistance",
    desc: "Investigate mechanisms of resistance to a therapy",
  },
  {
    value: "target_discovery",
    label: "Target Discovery",
    desc: "Identify novel therapeutic targets for a disease",
  },
  {
    value: "biomarker",
    label: "Biomarker",
    desc: "Find predictive or prognostic biomarkers",
  },
  {
    value: "combination_therapy",
    label: "Combination Therapy",
    desc: "Explore synergistic drug combinations",
  },
];

function NewInvestigationModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<InvestigationTemplate>("drug_resistance");
  const [disease, setDisease] = useState("NSCLC");
  const [context, setContext] = useState("EGFR-mutant");
  const [therapy, setTherapy] = useState("Osimertinib");
  const [question, setQuestion] = useState(
    "What mechanisms drive resistance?"
  );

  const mutation = useMutation({
    mutationFn: () =>
      api.createInvestigation({ template, disease, context, therapy, question }),
    onSuccess: async (inv) => {
      await api.ingest(inv.id);
      queryClient.invalidateQueries({ queryKey: ["investigations"] });
      navigate(`/workspace/${inv.id}`);
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-lg bg-bg-secondary border border-border rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-text-primary">
            New Investigation
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-text-muted hover:text-text-secondary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">
              Template
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTemplate(t.value)}
                  className={cn(
                    "p-3 rounded-lg border text-left transition-all",
                    template === t.value
                      ? "border-accent bg-accent-muted"
                      : "border-border bg-bg-tertiary hover:border-border-light"
                  )}
                >
                  <p
                    className={cn(
                      "text-xs font-medium",
                      template === t.value
                        ? "text-accent"
                        : "text-text-primary"
                    )}
                  >
                    {t.label}
                  </p>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {t.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1.5">
                Disease
              </label>
              <input
                value={disease}
                onChange={(e) => setDisease(e.target.value)}
                className="w-full bg-bg-tertiary border border-border rounded-md px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1.5">
                Context
              </label>
              <input
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full bg-bg-tertiary border border-border rounded-md px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1.5">
              Therapy
            </label>
            <input
              value={therapy}
              onChange={(e) => setTherapy(e.target.value)}
              className="w-full bg-bg-tertiary border border-border rounded-md px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1.5">
              Research Question
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={2}
              className="w-full bg-bg-tertiary border border-border rounded-md px-3 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/50 transition-colors resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !disease || !question}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-md transition-colors disabled:opacity-50"
          >
            {mutation.isPending ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <FlaskConical className="w-3.5 h-3.5" />
            )}
            Create & Ingest
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function InvestigationCard({ inv }: { inv: Investigation }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      onClick={() => navigate(`/workspace/${inv.id}`)}
      className="bg-bg-secondary border border-border rounded-lg p-4 cursor-pointer hover:border-border-light transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <FlaskConical className="w-4 h-4 text-accent" />
          <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">
            {inv.template.replace("_", " ")}
          </span>
        </div>
        <span
          className={cn(
            "px-2 py-0.5 text-[9px] font-medium rounded",
            inv.status === "complete"
              ? "bg-success/10 text-success"
              : "bg-warning/10 text-warning"
          )}
        >
          {inv.status}
        </span>
      </div>

      <h3 className="text-sm font-medium text-text-primary mb-1 group-hover:text-accent transition-colors">
        {inv.question}
      </h3>

      <div className="flex items-center gap-3 text-[10px] text-text-muted mb-3">
        <span>{inv.disease}</span>
        {inv.context && (
          <>
            <span>·</span>
            <span>{inv.context}</span>
          </>
        )}
        {inv.therapy && (
          <>
            <span>·</span>
            <span>{inv.therapy}</span>
          </>
        )}
      </div>

      {inv.mechanism_count > 0 && (
        <div className="flex items-center gap-4 text-[10px]">
          <div className="flex items-center gap-1 text-accent">
            <Activity className="w-3 h-3" />
            <span>{inv.mechanism_count} mechanisms</span>
          </div>
          {inv.strongest_support.length > 0 && (
            <span className="text-success">
              Top: {inv.strongest_support.join(", ")}
            </span>
          )}
          {inv.highest_conflict && (
            <div className="flex items-center gap-1 text-danger">
              <AlertTriangle className="w-3 h-3" />
              <span>{inv.highest_conflict}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <span className="text-[10px] text-text-muted">
          {formatDate(inv.created_at)}
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent transition-colors" />
      </div>
    </motion.div>
  );
}

export function InvestigationsPage() {
  const [showModal, setShowModal] = useState(false);
  const [showColdStart, setShowColdStart] = useState(false);

  const { data: investigations, isLoading } = useQuery({
    queryKey: ["investigations"],
    queryFn: api.listInvestigations,
  });

  useEffect(() => {
    if (!isLoading) {
      setShowColdStart(false);
      return;
    }
    const timer = setTimeout(() => setShowColdStart(true), 3000);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-text-primary">
              Investigations
            </h1>
            <p className="text-xs text-text-secondary mt-0.5">
              Scientific reasoning workspaces for hypothesis exploration
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Investigation
          </button>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            {showColdStart && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-1.5 mt-2 max-w-sm text-center"
              >
                <div className="flex items-center gap-1.5 text-amber-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium">Cold start detected</span>
                </div>
                <p className="text-[11px] text-text-secondary leading-relaxed">
                  The API is hosted on Azure's free tier and appears to be waking up from a cold start. This usually takes about a minute — hang tight while it warms up.
                </p>
              </motion.div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {investigations?.map((inv) => (
              <InvestigationCard key={inv.id} inv={inv} />
            ))}
          </AnimatePresence>
        </div>

        {investigations?.length === 0 && (
          <div className="flex flex-col items-center justify-center h-48 text-text-muted">
            <FlaskConical className="w-8 h-8 mb-3 opacity-40" />
            <p className="text-sm">No investigations yet</p>
            <p className="text-xs mt-1">
              Create one to start exploring hypotheses
            </p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <NewInvestigationModal onClose={() => setShowModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
