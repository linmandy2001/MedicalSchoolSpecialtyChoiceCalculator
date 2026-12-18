// Starting data. Salary comes from real compensation data (see data/salary.ts).
// The other sample ratings are rough, subjective placeholders meant to be
// changed, not facts about any specialty.
import type { Ratings, Weights } from "./scoring";
import { dataSalaryRating } from "./data/salary";

export interface Specialty {
  id: string;
  name: string;
  ratings: Ratings;
  /** Links a specialty to real-world data. Absent for specialties the student adds. */
  dataKey?: string;
  /** True when the student chose to replace the data salary with their own rating. */
  salaryCustom?: boolean;
}

export const DEFAULT_WEIGHTS: Weights = {
  passion: 5,
  lifestyle: 5,
  salary: 5,
  prestige: 5,
  path: 5,
};

// [name, lifestyle, prestige, path]. Salary comes from data. Passion starts at 5
// for every specialty because only the student can rate it.
const SAMPLE: Array<[string, number, number, number]> = [
  ["Anesthesiology", 7, 6, 6],
  ["Cardiology (via Internal Medicine)", 4, 9, 3],
  ["Dermatology", 9, 8, 3],
  ["Diagnostic Radiology", 7, 7, 5],
  ["Emergency Medicine", 6, 5, 8],
  ["Family Medicine", 7, 3, 10],
  ["General Surgery", 2, 7, 4],
  ["Internal Medicine", 6, 5, 9],
  ["Neurology", 6, 6, 7],
  ["Neurosurgery", 1, 10, 1],
  ["Obstetrics and Gynecology", 3, 5, 6],
  ["Ophthalmology", 8, 8, 3],
  ["Orthopaedic Surgery", 4, 8, 2],
  ["Otolaryngology (ENT)", 6, 8, 2],
  ["Pathology", 9, 4, 7],
  ["Pediatrics", 7, 4, 9],
  ["Physical Medicine and Rehabilitation", 9, 3, 8],
  ["Plastic Surgery", 5, 9, 1],
  ["Psychiatry", 8, 4, 8],
  ["Radiation Oncology", 9, 6, 3],
  ["Urology", 5, 7, 3],
];

export const DEFAULT_SPECIALTIES: Specialty[] = SAMPLE.map(([name, lifestyle, prestige, path], i) => ({
  id: `default-${i}`,
  name,
  dataKey: name,
  ratings: { passion: 5, lifestyle, salary: dataSalaryRating(name) ?? 5, prestige, path },
}));

/**
 * Apply real-world salary data to the specialties that have it, unless the
 * student chose their own salary rating. Saved data from before dataKey
 * existed is linked back to its default specialty by id.
 */
export function withData(specialties: Specialty[]): Specialty[] {
  return specialties.map((s) => {
    const legacyIndex = s.id.startsWith("default-") ? Number(s.id.slice("default-".length)) : -1;
    const dataKey = s.dataKey ?? SAMPLE[legacyIndex]?.[0];
    const salary = dataSalaryRating(dataKey);
    if (salary === undefined) return s;
    if (s.salaryCustom) return { ...s, dataKey };
    return { ...s, dataKey, ratings: { ...s.ratings, salary } };
  });
}
