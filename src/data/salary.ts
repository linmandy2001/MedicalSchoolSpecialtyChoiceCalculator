// Real-world salary data. Pure data and a lookup: the only math is the
// salaryToRating helper that scoring.ts provides for exactly this purpose.
import { salaryToRating } from "../scoring";

export const SALARY_SOURCE = {
  name: "Doximity 2026 Physician Compensation Report",
  url: "https://www.doximity.com/reports/physician-compensation-report/2026",
  detail: "Average annual compensation of full-time U.S. physicians, from nearly 23,000 surveys completed in 2025.",
};

/** Dollar range mapped onto the 1-10 salary rating. */
export const SALARY_RATING_RANGE = { low: 250_000, high: 625_000 };

/**
 * Average annual compensation by specialty, quoted from the report.
 * Keys match the default specialty names in defaults.ts.
 */
export const SALARY_USD: Record<string, { usd: number; reportedAs: string }> = {
  Anesthesiology: { usd: 557_131, reportedAs: "Anesthesiology" },
  "Cardiology (via Internal Medicine)": { usd: 604_635, reportedAs: "Cardiology" },
  Dermatology: { usd: 497_509, reportedAs: "Dermatology" },
  "Diagnostic Radiology": { usd: 609_684, reportedAs: "Radiology" },
  "Emergency Medicine": { usd: 423_723, reportedAs: "Emergency Medicine" },
  "Family Medicine": { usd: 325_040, reportedAs: "Family Medicine" },
  "General Surgery": { usd: 501_003, reportedAs: "General Surgery" },
  "Internal Medicine": { usd: 339_274, reportedAs: "Internal Medicine" },
  Neurology: { usd: 371_087, reportedAs: "Neurology" },
  Neurosurgery: { usd: 829_161, reportedAs: "Neurosurgery" },
  "Obstetrics and Gynecology": { usd: 420_859, reportedAs: "Obstetrics & Gynecology" },
  Ophthalmology: { usd: 487_438, reportedAs: "Ophthalmology" },
  "Orthopaedic Surgery": { usd: 696_852, reportedAs: "Orthopaedic Surgery" },
  "Otolaryngology (ENT)": { usd: 549_810, reportedAs: "Otolaryngology (ENT)" },
  Pathology: { usd: 410_039, reportedAs: "Pathology" },
  Pediatrics: { usd: 273_665, reportedAs: "Pediatrics" },
  "Physical Medicine and Rehabilitation": { usd: 376_234, reportedAs: "Physical Medicine/Rehab" },
  "Plastic Surgery": { usd: 625_757, reportedAs: "Plastic Surgery" },
  Psychiatry: { usd: 350_786, reportedAs: "Psychiatry" },
  "Radiation Oncology": { usd: 613_837, reportedAs: "Radiation Oncology" },
  Urology: { usd: 566_740, reportedAs: "Urology" },
};

/** Salary rating from the data, rounded to one decimal, or undefined if this specialty has no data. */
export function dataSalaryRating(dataKey: string | undefined): number | undefined {
  const row = dataKey ? SALARY_USD[dataKey] : undefined;
  if (!row) return undefined;
  const r = salaryToRating(row.usd, SALARY_RATING_RANGE.low, SALARY_RATING_RANGE.high);
  return Math.round(r * 10) / 10;
}

export const formatUsdK = (usd: number) => `$${Math.round(usd / 1000)}k`;
