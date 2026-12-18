// Display metadata for each criterion. UI-only: no scoring logic here.
import type { CriterionKey } from "./scoring";

export interface CriterionMeta {
  label: string;
  short: string;
  help: string;
  /** Tailwind background class for breakdown bars and legend swatches. */
  color: string;
}

export const CRITERION_META: Record<CriterionKey, CriterionMeta> = {
  passion: {
    label: "Passion",
    short: "Passion",
    help: "How much the day-to-day work excites you.",
    color: "bg-rose-500",
  },
  lifestyle: {
    label: "Lifestyle",
    short: "Lifestyle",
    help: "Hours, call, flexibility, control over your schedule.",
    color: "bg-emerald-500",
  },
  salary: {
    label: "Salary",
    short: "Salary",
    help: "Expected compensation after training.",
    color: "bg-amber-500",
  },
  prestige: {
    label: "Prestige",
    short: "Prestige",
    help: "How much the field's reputation matters to you.",
    color: "bg-sky-500",
  },
  path: {
    label: "Investment time and path",
    short: "Path",
    help: "Training length, match difficulty and risk. 10 = easiest, shortest, lowest risk.",
    color: "bg-violet-500",
  },
};
