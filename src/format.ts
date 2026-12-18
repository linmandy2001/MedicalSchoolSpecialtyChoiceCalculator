// Display helpers. Not scoring: these only format numbers scoring.ts produced.

/**
 * Round fractions (summing to 1) to whole percentages that sum to exactly 100,
 * using the largest-remainder method so the shown numbers never total 99 or 101.
 */
export function toWholePercents<K extends string>(fractions: Record<K, number>, keys: readonly K[]): Record<K, number> {
  const raw = keys.map((k) => fractions[k] * 100);
  const floors = raw.map(Math.floor);
  let remaining = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((v, i) => ({ i, rem: v - floors[i] }))
    .sort((a, b) => b.rem - a.rem);
  for (const { i } of order) {
    if (remaining <= 0) break;
    floors[i] += 1;
    remaining -= 1;
  }
  const out = {} as Record<K, number>;
  keys.forEach((k, i) => (out[k] = floors[i]));
  return out;
}
