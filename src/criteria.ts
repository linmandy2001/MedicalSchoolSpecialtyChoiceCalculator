// Display metadata for each criterion. UI-only: no scoring logic here.
import type { CriterionKey } from "./scoring";

export interface CriterionMeta {
  label: string;
  short: string;
  /** Flavor name used in the story. */
  epithet: string;
  help: string;
  /** Tailwind background class for bars and swatches. */
  color: string;
  /** Same color as a hex value, for slider fills. */
  hex: string;
  glyph: string;
}

export const CRITERION_META: Record<CriterionKey, CriterionMeta> = {
  passion: {
    label: "Passion",
    short: "Passion",
    epithet: "The Heart's Flame",
    help: "How much the day-to-day work excites you.",
    color: "bg-[#b3263a]",
    hex: "#b3263a",
    glyph: "♥",
  },
  lifestyle: {
    label: "Lifestyle",
    short: "Lifestyle",
    epithet: "The Quiet Hours",
    help: "Hours, call, flexibility, control over your schedule.",
    color: "bg-[#2f7d5b]",
    hex: "#2f7d5b",
    glyph: "☾",
  },
  salary: {
    label: "Salary",
    short: "Salary",
    epithet: "The Golden Purse",
    help: "Expected compensation after training.",
    color: "bg-[#d4a02a]",
    hex: "#d4a02a",
    glyph: "✦",
  },
  prestige: {
    label: "Prestige",
    short: "Prestige",
    epithet: "The Laurel Crown",
    help: "How much the field's reputation matters to you.",
    color: "bg-[#2f5fa8]",
    hex: "#2f5fa8",
    glyph: "♛",
  },
  path: {
    label: "Investment time and path",
    short: "Path",
    epithet: "The Winding Road",
    help: "Training length, match difficulty and risk. 10 = easiest, shortest, lowest risk.",
    color: "bg-[#6d3fa0]",
    hex: "#6d3fa0",
    glyph: "➶",
  },
};
