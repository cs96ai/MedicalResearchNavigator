import { useState } from "react";
import { motion } from "framer-motion";
import {
  Database,
  BookOpen,
  Stethoscope,
  Target,
  Package,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { EvidenceType } from "@/types";

interface SourceToggle {
  key: string;
  label: string;
  desc: string;
  icon: typeof Database;
  enabled: boolean;
}

const EVIDENCE_TYPES: { value: EvidenceType; label: string; weight: number }[] = [
  { value: "patient_biopsy", label: "Patient Biopsy", weight: 5 },
  { value: "clinical_cohort", label: "Clinical Cohort", weight: 4 },
  { value: "xenograft", label: "Xenograft", weight: 3 },
  { value: "cell_line", label: "Cell Line", weight: 2 },
  { value: "in_vitro", label: "In Vitro", weight: 1 },
];

export function SourcesPage() {
  const [sources, setSources] = useState<SourceToggle[]>([
    {
      key: "pubmed",
      label: "PubMed",
      desc: "Biomedical literature abstracts and full-text articles",
      icon: BookOpen,
      enabled: true,
    },
    {
      key: "clinical_trials",
      label: "ClinicalTrials.gov",
      desc: "Registered clinical trials and results",
      icon: Stethoscope,
      enabled: true,
    },
    {
      key: "open_targets",
      label: "OpenTargets",
      desc: "Target-disease associations and genetic evidence",
      icon: Target,
      enabled: false,
    },
    {
      key: "curated_pack",
      label: "Curated Demo Pack",
      desc: "Pre-curated dataset for NSCLC/EGFR resistance demo",
      icon: Package,
      enabled: true,
    },
  ]);

  const [yearFrom, setYearFrom] = useState(2016);
  const [yearTo, setYearTo] = useState(2025);
  const [enabledTypes, setEnabledTypes] = useState<Set<EvidenceType>>(
    new Set(["patient_biopsy", "clinical_cohort", "cell_line"])
  );
  const [preferHuman, setPreferHuman] = useState(true);

  const toggleSource = (key: string) => {
    setSources((prev) =>
      prev.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const toggleEvidenceType = (type: EvidenceType) => {
    setEnabledTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">
            Evidence Sources
          </h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Configure which data sources and evidence types to include in your
            investigations
          </p>
        </div>

        {/* Data Sources */}
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-accent" />
            Data Sources
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {sources.map((source) => (
              <motion.button
                key={source.key}
                whileHover={{ y: -1 }}
                onClick={() => toggleSource(source.key)}
                className={cn(
                  "p-4 rounded-lg border text-left transition-all",
                  source.enabled
                    ? "border-accent bg-accent-muted"
                    : "border-border bg-bg-secondary hover:border-border-light"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <source.icon
                    className={cn(
                      "w-4 h-4",
                      source.enabled ? "text-accent" : "text-text-muted"
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs font-medium",
                      source.enabled ? "text-accent" : "text-text-primary"
                    )}
                  >
                    {source.label}
                  </span>
                  <div
                    className={cn(
                      "ml-auto w-8 h-4 rounded-full transition-colors relative",
                      source.enabled ? "bg-accent" : "bg-bg-hover"
                    )}
                  >
                    <div
                      className={cn(
                        "absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform",
                        source.enabled ? "translate-x-4.5" : "translate-x-0.5"
                      )}
                    />
                  </div>
                </div>
                <p className="text-[10px] text-text-muted">{source.desc}</p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* Date Range */}
        <section className="mb-8">
          <h2 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-3 flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-accent" />
            Filters
          </h2>

          <div className="bg-bg-secondary border border-border rounded-lg p-4 space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">
                Year Range
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={yearFrom}
                  onChange={(e) => setYearFrom(Number(e.target.value))}
                  min={2000}
                  max={2025}
                  className="w-24 bg-bg-tertiary border border-border rounded-md px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent/50"
                />
                <span className="text-text-muted text-xs">to</span>
                <input
                  type="number"
                  value={yearTo}
                  onChange={(e) => setYearTo(Number(e.target.value))}
                  min={2000}
                  max={2025}
                  className="w-24 bg-bg-tertiary border border-border rounded-md px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">
                Evidence Type Weighting
              </label>
              <div className="space-y-2">
                {EVIDENCE_TYPES.map((et) => (
                  <button
                    key={et.value}
                    onClick={() => toggleEvidenceType(et.value)}
                    className={cn(
                      "flex items-center justify-between w-full px-3 py-2 rounded-md border transition-all",
                      enabledTypes.has(et.value)
                        ? "border-accent/30 bg-accent-muted"
                        : "border-border bg-bg-tertiary hover:border-border-light"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-3.5 h-3.5 rounded border flex items-center justify-center",
                          enabledTypes.has(et.value)
                            ? "bg-accent border-accent"
                            : "border-border"
                        )}
                      >
                        {enabledTypes.has(et.value) && (
                          <svg
                            className="w-2.5 h-2.5 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <span
                        className={cn(
                          "text-xs",
                          enabledTypes.has(et.value)
                            ? "text-text-primary"
                            : "text-text-secondary"
                        )}
                      >
                        {et.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div
                          key={i}
                          className={cn(
                            "w-1.5 h-3 rounded-sm",
                            i < et.weight ? "bg-accent/60" : "bg-bg-hover"
                          )}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border">
              <div>
                <p className="text-xs text-text-primary font-medium">
                  Prefer Human Evidence
                </p>
                <p className="text-[10px] text-text-muted">
                  Weight: Human &gt; Animal &gt; Cell Line
                </p>
              </div>
              <button
                onClick={() => setPreferHuman(!preferHuman)}
                className={cn(
                  "w-10 h-5 rounded-full transition-colors relative",
                  preferHuman ? "bg-accent" : "bg-bg-hover"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform",
                    preferHuman ? "translate-x-5.5" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
