import type { TenderResult } from "@/components/Badge";

// What the user reads for each result of a tender
export const RESULT_LABELS: Record<TenderResult, string> = {
  won: "Remportée",
  lost: "Perdue",
  progress: "En cours",
  hold: "En suspens",
};
