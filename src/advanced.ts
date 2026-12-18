// Maps the Advanced panel's form state to and from a ScoringConfig.
// Pure translation only: the scoring itself lives in scoring.ts.
import type { CriterionKey, Filter, ScoringConfig } from "./scoring";

export interface FilterForm {
  id: string;
  criterion: CriterionKey;
  min: number;
  unlessEnabled: boolean;
  unlessCriterion: CriterionKey;
  unlessAtLeast: number;
}

export interface AdvancedState {
  filtersEnabled: boolean;
  filters: FilterForm[];
  salaryCurveEnabled: boolean;
  /** 0-1 position on the rating scale, as scoring.ts expects. */
  salaryAt: number;
  /** 0-1 value share earned at the threshold. */
  salaryFloor: number;
}

let nextId = 0;
export const newFilterId = () => `f-${Date.now().toString(36)}-${nextId++}`;

export const blankFilter = (): FilterForm => ({
  id: newFilterId(),
  criterion: "lifestyle",
  min: 7,
  unlessEnabled: true,
  unlessCriterion: "salary",
  unlessAtLeast: 10,
});

export const DEFAULT_ADVANCED: AdvancedState = {
  filtersEnabled: false,
  filters: [blankFilter()],
  salaryCurveEnabled: false,
  salaryAt: 0.8,
  salaryFloor: 0.15,
};

export function toConfig(a: AdvancedState): ScoringConfig {
  const config: ScoringConfig = {};
  if (a.salaryCurveEnabled) {
    config.curves = {
      salary: { type: "threshold", at: a.salaryAt, floor: a.salaryFloor },
    };
  }
  if (a.filtersEnabled && a.filters.length > 0) {
    config.filters = a.filters.map((f): Filter => ({
      criterion: f.criterion,
      min: f.min,
      ...(f.unlessEnabled
        ? { unless: { criterion: f.unlessCriterion, atLeast: f.unlessAtLeast } }
        : {}),
    }));
  }
  return config;
}

/** Load a ScoringConfig (such as a preset) into the form. */
export function fromConfig(config: ScoringConfig): AdvancedState {
  const salary = config.curves?.salary;
  const threshold = salary?.type === "threshold" ? salary : undefined;
  const filters = (config.filters ?? []).map(
    (f): FilterForm => ({
      id: newFilterId(),
      criterion: f.criterion,
      min: f.min,
      unlessEnabled: Boolean(f.unless),
      unlessCriterion: f.unless?.criterion ?? "salary",
      unlessAtLeast: f.unless?.atLeast ?? 10,
    })
  );
  return {
    filtersEnabled: filters.length > 0,
    filters: filters.length > 0 ? filters : [blankFilter()],
    salaryCurveEnabled: Boolean(threshold),
    salaryAt: threshold?.at ?? DEFAULT_ADVANCED.salaryAt,
    salaryFloor: threshold?.floor ?? DEFAULT_ADVANCED.salaryFloor,
  };
}
