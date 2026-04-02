import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function confidenceColor(confidence: number): string {
  if (confidence >= 0.85) return "text-success";
  if (confidence >= 0.7) return "text-warning";
  return "text-danger";
}

export function confidenceBg(confidence: number): string {
  if (confidence >= 0.85) return "bg-success/20";
  if (confidence >= 0.7) return "bg-warning/20";
  return "bg-danger/20";
}

export function effortColor(effort: string): string {
  if (effort === "low") return "text-success";
  if (effort === "medium") return "text-warning";
  return "text-danger";
}

export function evidenceTypeLabel(type: string): string {
  const map: Record<string, string> = {
    patient_biopsy: "Patient Biopsy",
    clinical_cohort: "Clinical Cohort",
    cell_line: "Cell Line",
    xenograft: "Xenograft",
    in_vitro: "In Vitro",
  };
  return map[type] || type;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
