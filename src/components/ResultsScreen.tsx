import { CRITERIA, type ScoreResult } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";

type Ranked = Specialty & { result: ScoreResult };

interface Props {
  ranked: Ranked[];
}

function BreakdownBar({ result, name }: { result: ScoreResult; name: string }) {
  const summary = CRITERIA.map((k) => `${CRITERION_META[k].short} ${result.breakdown[k].toFixed(1)}`).join(", ");
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${name} breakdown out of 100: ${summary}`}>
        {CRITERIA.map((k) => (
          <div
            key={k}
            className={CRITERION_META[k].color}
            style={{ width: `${result.breakdown[k]}%` }}
            title={`${CRITERION_META[k].label}: ${result.breakdown[k].toFixed(1)} points`}
          />
        ))}
      </div>
      <dl className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600">
        {CRITERIA.map((k) => (
          <div key={k} className="flex items-center gap-1">
            <span className={`inline-block h-2 w-2 rounded-sm ${CRITERION_META[k].color}`} aria-hidden="true" />
            <dt>{CRITERION_META[k].short}</dt>
            <dd className="tabular-nums font-medium text-slate-800">{result.breakdown[k].toFixed(1)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ResultsScreen({ ranked }: Props) {
  const passing = ranked.filter((r) => !r.result.excluded);
  const excluded = ranked.filter((r) => r.result.excluded);

  return (
    <section aria-labelledby="results-heading" className="space-y-4">
      <header className="space-y-2">
        <h2 id="results-heading" className="text-xl font-semibold">Your ranking</h2>
        <p className="rounded-md border border-slate-200 bg-slate-100 p-3 text-sm text-slate-700">
          This ranking comes entirely from your own weights and ratings. It is a decision aid to help you think, not
          career advice. Talk to mentors and residents, and trust what you learn on rotations.
        </p>
      </header>

      {passing.length === 0 ? (
        <p className="text-slate-600">No specialties pass your filters. Loosen a must-have in Advanced options.</p>
      ) : (
        <ol className="space-y-3">
          {passing.map((r, i) => (
            <li key={r.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-baseline gap-3">
                <span className="w-8 shrink-0 text-right text-lg font-semibold text-slate-400 tabular-nums">{i + 1}</span>
                <span className="flex-1 font-medium">{r.name || "Untitled"}</span>
                <span className="tabular-nums text-xl font-bold">
                  {r.result.total.toFixed(1)}
                  <span className="sr-only"> out of 100</span>
                </span>
              </div>
              <div className="sm:pl-11">
                <BreakdownBar result={r.result} name={r.name} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {excluded.length > 0 && (
        <section aria-labelledby="excluded-heading" className="space-y-2 pt-4">
          <h3 id="excluded-heading" className="text-lg font-semibold">Excluded by your must-haves ({excluded.length})</h3>
          <ul className="space-y-2">
            {excluded.map((r) => (
              <li key={r.id} className="rounded-lg border border-dashed border-slate-300 bg-white/60 p-3">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-medium text-slate-700">{r.name || "Untitled"}</span>
                  <span className="tabular-nums text-sm text-slate-500">would score {r.result.total.toFixed(1)}</span>
                </div>
                <ul className="mt-1 list-disc pl-5 text-sm text-slate-600">
                  {r.result.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  );
}
