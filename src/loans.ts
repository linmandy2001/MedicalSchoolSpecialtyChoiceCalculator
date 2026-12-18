// Loan calculator settings as the student enters them (percent and monthly units),
// and the conversion to the pure finance model.
import { DEFAULT_LOAN_INPUTS, type LoanInputs } from "./finance";

export interface LoanSettings {
  loans: number;
  ratePct: number;
  gradAge: number;
  residencyMonthly: number;
  savePct: number;
  returnPct: number;
  /** Specialty shown in the chart (a key of TRAINING_YEARS), or "" for the default. */
  selected: string;
}

/** 0.07 -> 7, without float noise like 7.000000000000001. */
const pct = (share: number) => Math.round(share * 10_000) / 100;

export const DEFAULT_LOAN_SETTINGS: LoanSettings = {
  loans: DEFAULT_LOAN_INPUTS.loans,
  ratePct: pct(DEFAULT_LOAN_INPUTS.loanRate),
  gradAge: DEFAULT_LOAN_INPUTS.gradAge,
  residencyMonthly: 0,
  savePct: pct(DEFAULT_LOAN_INPUTS.saveShare),
  returnPct: pct(DEFAULT_LOAN_INPUTS.investReturn),
  selected: "",
};

export const toLoanInputs = (s: LoanSettings): LoanInputs => ({
  ...DEFAULT_LOAN_INPUTS,
  loans: s.loans,
  loanRate: s.ratePct / 100,
  gradAge: s.gradAge,
  residencyPaymentPerYear: s.residencyMonthly * 12,
  saveShare: s.savePct / 100,
  investReturn: s.returnPct / 100,
});

export const isLoanSettings = (v: unknown): v is LoanSettings => {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return (["loans", "ratePct", "gradAge", "residencyMonthly", "savePct", "returnPct"] as const).every(
    (k) => typeof o[k] === "number" && Number.isFinite(o[k]),
  ) && typeof o.selected === "string";
};

/** "$1.2M", "$250k", "−$31k", "$0". */
export function formatMoney(v: number): string {
  const sign = v < 0 ? "−" : "";
  const a = Math.abs(v);
  if (a >= 999_500) return `${sign}$${(a / 1_000_000).toFixed(a >= 9_950_000 ? 0 : 1).replace(/\.0$/, "")}M`;
  if (a >= 1_000) return `${sign}$${Math.round(a / 1_000)}k`;
  return `${sign}$${Math.round(a)}`;
}

/** Whole age for display, or a "not by" note. */
export const formatAge = (age: number | null, endAge: number) => (age === null ? `After ${endAge}` : `${Math.round(age)}`);
