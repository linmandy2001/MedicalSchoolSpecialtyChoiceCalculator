// finance.ts
// Pure loan-payoff and net-worth projection. No React, no UI, no storage.
// Kept separate from scoring.ts: this is a reference calculator, not part of the ranking.

export interface LoanInputs {
  /** Total student loans owed at med school graduation, in dollars. */
  loans: number;
  /** Annual interest rate on the loans, e.g. 0.065 for 6.5%. */
  loanRate: number;
  /** Age at med school graduation. */
  gradAge: number;
  /** Dollars paid toward loans each year during residency (0 = nothing; interest piles up). */
  residencyPaymentPerYear: number;
  /** Share of gross attending pay set aside each year, first for loans, then investing (0-1). */
  saveShare: number;
  /** Annual investment return, e.g. 0.07 for 7%. */
  investReturn: number;
  /** Age the projection runs to. */
  endAge: number;
}

export interface YearPoint {
  age: number;
  loanBalance: number;
  investments: number;
  netWorth: number;
  phase: "residency" | "attending";
}

export interface Projection {
  points: YearPoint[];
  /** Loan balance on the day training ends. */
  debtAtAttending: number;
  /** Age the loans are fully paid off, or null if not by endAge. Fractional within the year. */
  payoffAge: number | null;
  /** Total interest paid or added over the life of the loans (up to endAge). */
  totalInterest: number;
}

export const DEFAULT_LOAN_INPUTS: LoanInputs = {
  loans: 250_000,
  loanRate: 0.08,
  gradAge: 26,
  residencyPaymentPerYear: 0,
  saveShare: 0.3,
  investReturn: 0.07,
  endAge: 65,
};

/**
 * Project loans and net worth year by year, compounding annually.
 * Residency: loans grow at loanRate, minus any residency payments; nothing is invested.
 * Attending: each year, saveShare of salary goes to the loans first, the rest is invested.
 * Taxes, raises and living costs beyond the set-aside share are ignored.
 */
export function projectLoans(input: LoanInputs, trainingYears: number, salary: number): Projection {
  const i = Math.max(input.loanRate, 0);
  const r = input.investReturn;
  let balance = Math.max(input.loans, 0);
  let invest = 0;
  let totalInterest = 0;
  let payoffAge: number | null = balance === 0 ? input.gradAge : null;
  let debtAtAttending = balance;

  const points: YearPoint[] = [{ age: input.gradAge, loanBalance: balance, investments: 0, netWorth: -balance, phase: "residency" }];

  for (let age = input.gradAge + 1; age <= input.endAge; age++) {
    const yearIndex = age - input.gradAge; // 1 = first year after graduation
    const inResidency = yearIndex <= trainingYears;

    const interest = balance * i;
    totalInterest += interest;
    const owed = balance + interest;

    if (inResidency) {
      const pay = Math.min(input.residencyPaymentPerYear, owed);
      balance = owed - pay;
      if (payoffAge === null && balance <= 0 && input.loans > 0) payoffAge = age - 1 + (owed > 0 ? pay / owed : 0);
    } else {
      const budget = salary * input.saveShare;
      const toLoans = Math.min(budget, owed);
      if (payoffAge === null && owed > 0 && budget >= owed) payoffAge = age - 1 + owed / budget;
      balance = owed - toLoans;
      invest = invest * (1 + r) + (budget - toLoans);
    }

    if (yearIndex === trainingYears) debtAtAttending = balance;
    const net = invest - balance;
    points.push({ age, loanBalance: balance, investments: invest, netWorth: net, phase: inResidency ? "residency" : "attending" });
  }

  if (trainingYears === 0) debtAtAttending = Math.max(input.loans, 0);
  return { points, debtAtAttending, payoffAge, totalInterest };
}

/**
 * First age (fractional, interpolated within the year) at which net worth reaches target,
 * or null if it never does by the end of the projection.
 * Note: because savings go to loans first, net worth turns positive the year the loans are paid off.
 */
export function ageWhenNetWorthReaches(p: Projection, target: number): number | null {
  const pts = p.points;
  if (pts.length && pts[0].netWorth >= target) return pts[0].age;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (b.netWorth >= target) return a.age + (target - a.netWorth) / (b.netWorth - a.netWorth);
  }
  return null;
}

/** Net worth at a given whole age, or undefined if outside the projection. */
export const netWorthAt = (p: Projection, age: number) => p.points.find((pt) => pt.age === age)?.netWorth;
