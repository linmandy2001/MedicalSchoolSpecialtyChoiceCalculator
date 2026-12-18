// Editable starting data. These sample ratings are rough, subjective
// placeholders meant to be changed, not facts about any specialty.
import type { Ratings, Weights } from "./scoring";

export interface Specialty {
  id: string;
  name: string;
  ratings: Ratings;
}

export const DEFAULT_WEIGHTS: Weights = {
  passion: 5,
  lifestyle: 5,
  salary: 5,
  prestige: 5,
  path: 5,
};

// [name, lifestyle, salary, prestige, path]. Passion starts at 5 for every
// specialty because only the student can rate it.
const SAMPLE: Array<[string, number, number, number, number]> = [
  ["Anesthesiology", 7, 8, 6, 6],
  ["Cardiology (via Internal Medicine)", 4, 9, 9, 3],
  ["Dermatology", 9, 8, 8, 3],
  ["Diagnostic Radiology", 7, 9, 7, 5],
  ["Emergency Medicine", 6, 6, 5, 8],
  ["Family Medicine", 7, 3, 3, 10],
  ["General Surgery", 2, 7, 7, 4],
  ["Internal Medicine", 6, 4, 5, 9],
  ["Neurology", 6, 5, 6, 7],
  ["Neurosurgery", 1, 10, 10, 1],
  ["Obstetrics and Gynecology", 3, 6, 5, 6],
  ["Ophthalmology", 8, 8, 8, 3],
  ["Orthopaedic Surgery", 4, 10, 8, 2],
  ["Otolaryngology (ENT)", 6, 8, 8, 2],
  ["Pathology", 9, 6, 4, 7],
  ["Pediatrics", 7, 2, 4, 9],
  ["Physical Medicine and Rehabilitation", 9, 5, 3, 8],
  ["Plastic Surgery", 5, 10, 9, 1],
  ["Psychiatry", 8, 5, 4, 8],
  ["Radiation Oncology", 9, 9, 6, 3],
  ["Urology", 5, 9, 7, 3],
];

export const DEFAULT_SPECIALTIES: Specialty[] = SAMPLE.map(
  ([name, lifestyle, salary, prestige, path], i) => ({
    id: `default-${i}`,
    name,
    ratings: { passion: 5, lifestyle, salary, prestige, path },
  })
);
