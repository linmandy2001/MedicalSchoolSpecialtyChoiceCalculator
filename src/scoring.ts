// scoring.ts
// Pure scoring logic for the specialty chooser. No React, no UI, no storage.
// Today: weighted sum. Built in: per-criterion curves and must-have filters.

export type CriterionKey = "passion" | "lifestyle" | "salary" | "prestige" | "path";

export const CRITERIA: CriterionKey[] = ["passion", "lifestyle", "salary", "prestige", "path"];

/** Ratings run 1-10 for each criterion. For "path", 10 = easiest/shortest/lowest risk. */
export type Ratings = Record<CriterionKey, number>;

/** Weights can be any non-negative numbers. They are normalized to sum to 100%. */
export type Weights = Record<CriterionKey, number>;

/**
 * How a rating turns into value.
 * - linear:    every point counts the same (the basic formula)
 * - power:     exponent < 1 = diminishing returns, > 1 = increasing returns
 * - threshold: little value below `at`, then value climbs fast
 *              (your "lifestyle always wins unless the pay is ~$300k" idea).
 *              `at` is 0-1 on the rating scale; `floor` is the value share
 *              earned by reaching the threshold (0-1).
 */
export type Curve =
  | { type: "linear" }
  | { type: "power"; exponent: number }
  | { type: "threshold"; at: number; floor: number };

/**
 * A must-have rule. A specialty is excluded if `criterion` rates below `min`,
 * unless the optional `unless` exemption is met.
 * Example: lifestyle >= 7, unless salary >= 10.
 */
export interface Filter {
  criterion: CriterionKey;
  min: number;
  unless?: { criterion: CriterionKey; atLeast: number };
}

export interface ScoringConfig {
  curves?: Partial<Record<CriterionKey, Curve>>;
  filters?: Filter[];
}

export interface ScoreResult {
  /** 0-100. Higher is better. */
  total: number;
  /** Points each criterion contributed to the total. Sums to `total`. */
  breakdown: Record<CriterionKey, number>;
  /** True if any must-have filter failed. Show these below the ranked list. */
  excluded: boolean;
  /** Plain-language reasons for exclusion, ready to display. */
  reasons: string[];
}

/** Default: the simple weighted sum. */
export const DEFAULT_CONFIG: ScoringConfig = {};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Rescale a 1-10 rating to 0-1. */
const normalizeRating = (rating: number) => (clamp(rating, 1, 10) - 1) / 9;

/** Apply a curve to a 0-1 value. Output is also 0-1. */
export function applyCurve(r: number, curve: Curve = { type: "linear" }): number {
  switch (curve.type) {
    case "linear":
      return r;
    case "power":
      return Math.pow(r, Math.max(curve.exponent, 0.01));
    case "threshold": {
      const at = clamp(curve.at, 0.01, 0.99);
      const floor = clamp(curve.floor, 0, 1);
      return r < at
        ? floor * (r / at)
        : floor + (1 - floor) * ((r - at) / (1 - at));
    }
  }
}

/** Turn weights into fractions that add up to 1. Falls back to equal weights if all zero. */
export function normalizeWeights(weights: Weights): Weights {
  const total = CRITERIA.reduce((sum, k) => sum + Math.max(weights[k], 0), 0);
  const out = {} as Weights;
  for (const k of CRITERIA) {
    out[k] = total > 0 ? Math.max(weights[k], 0) / total : 1 / CRITERIA.length;
  }
  return out;
}

/** Check must-have filters. Returns reasons for any that fail. */
export function checkFilters(ratings: Ratings, filters: Filter[] = []): string[] {
  const reasons: string[] = [];
  for (const f of filters) {
    if (ratings[f.criterion] >= f.min) continue;
    const exempt = f.unless && ratings[f.unless.criterion] >= f.unless.atLeast;
    if (exempt) continue;
    const exception = f.unless
      ? ` (unless ${f.unless.criterion} is ${f.unless.atLeast}+)`
      : "";
    reasons.push(`${f.criterion} is below your minimum of ${f.min}${exception}`);
  }
  return reasons;
}

/** Score one specialty. */
export function scoreSpecialty(
  ratings: Ratings,
  weights: Weights,
  config: ScoringConfig = DEFAULT_CONFIG
): ScoreResult {
  const w = normalizeWeights(weights);
  const breakdown = {} as Record<CriterionKey, number>;
  let total = 0;

  for (const k of CRITERIA) {
    const value = applyCurve(normalizeRating(ratings[k]), config.curves?.[k]);
    breakdown[k] = value * w[k] * 100;
    total += breakdown[k];
  }

  const reasons = checkFilters(ratings, config.filters);
  return { total, breakdown, excluded: reasons.length > 0, reasons };
}

/** Score and rank many specialties. Passing specialties first, then excluded ones. */
export function rankSpecialties<T extends { name: string; ratings: Ratings }>(
  specialties: T[],
  weights: Weights,
  config: ScoringConfig = DEFAULT_CONFIG
): Array<T & { result: ScoreResult }> {
  return specialties
    .map((s) => ({ ...s, result: scoreSpecialty(s.ratings, weights, config) }))
    .sort((a, b) => {
      if (a.result.excluded !== b.result.excluded) return a.result.excluded ? 1 : -1;
      return b.result.total - a.result.total;
    });
}

/**
 * Optional helper: convert real dollars to a 1-10 salary rating, so your
 * "$300k" rule can use actual numbers. Linear between `low` and `high`.
 */
export function salaryToRating(dollars: number, low = 100_000, high = 300_000): number {
  return 1 + 9 * clamp((dollars - low) / (high - low), 0, 1);
}

/** Example: your own preference profile. */
export const MANDY_STYLE_CONFIG: ScoringConfig = {
  curves: {
    // Salary adds little until it nears the top of the scale, then jumps.
    salary: { type: "threshold", at: 0.8, floor: 0.15 },
  },
  filters: [
    // Lifestyle must be 7+, unless salary is top-tier (rating 10 is roughly $300k+).
    { criterion: "lifestyle", min: 7, unless: { criterion: "salary", atLeast: 10 } },
  ],
};
