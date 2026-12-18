// Display metadata for each criterion. UI-only: no scoring logic here.
import type { CriterionKey } from "./scoring";

export interface CriterionMeta {
  label: string;
  short: string;
  help: string;
  /** Tailwind background class for bars and dots. */
  color: string;
  /** Same color as a hex value, for slider fills. */
  hex: string;
}

export const CRITERION_META: Record<CriterionKey, CriterionMeta> = {
  passion: {
    label: "Passion",
    short: "Passion",
    help: "How much the day-to-day work excites you.",
    color: "bg-[#f43f5e]",
    hex: "#f43f5e",
  },
  lifestyle: {
    label: "Lifestyle",
    short: "Lifestyle",
    help: "Hours, call, flexibility, control over your schedule.",
    color: "bg-[#10b981]",
    hex: "#10b981",
  },
  salary: {
    label: "Salary",
    short: "Salary",
    help: "Expected compensation after training.",
    color: "bg-[#f59e0b]",
    hex: "#f59e0b",
  },
  prestige: {
    label: "Prestige",
    short: "Prestige",
    help: "How much the field's reputation matters to you.",
    color: "bg-[#3b82f6]",
    hex: "#3b82f6",
  },
  path: {
    label: "Investment time and path",
    short: "Path",
    help: "Training length, match difficulty and risk. 10 = easiest, shortest, lowest risk.",
    color: "bg-[#8b5cf6]",
    hex: "#8b5cf6",
  },
};
