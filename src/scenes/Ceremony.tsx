import { useEffect, useMemo, useState } from "react";
import { CRITERIA, normalizeWeights, type ScoreResult, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";
import type { AdvancedState } from "../advanced";
import { prefersReducedMotion } from "../magic/useTypewriter";
import { RoomFrame } from "./RoomFrame";
import { TRAINING_YEARS } from "../data/training";

type Ranked = Specialty & { result: ScoreResult };

interface Props {
  ranked: Ranked[];
  weights: Weights;
  advanced: AdvancedState;
  onEditRules: () => void;
  /** Open the loan calculator for a specialty with salary data. */
  onLoans: (dataKey: string) => void;
}

function BreakdownBar({ result, name, onDark = false }: { result: ScoreResult; name: string; onDark?: boolean }) {
  const summary = CRITERIA.map((k) => `${CRITERION_META[k].short} ${result.breakdown[k].toFixed(1)}`).join(", ");
  return (
    <div>
      <div
        className={`flex h-2.5 w-full overflow-hidden rounded-full ${onDark ? "bg-white/20" : "bg-neutral-100"}`}
        role="img"
        aria-label={`${name} breakdown out of 100: ${summary}`}
      >
        {CRITERIA.map((k) => (
          <div
            key={k}
            className={CRITERION_META[k].color}
            style={{ width: `${result.breakdown[k]}%` }}
            title={`${CRITERION_META[k].label}: ${result.breakdown[k].toFixed(1)} points`}
          />
        ))}
      </div>
      <dl className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs ${onDark ? "text-white/80" : "text-neutral-500"}`}>
        {CRITERIA.map((k) => (
          <div key={k} className="flex items-center gap-1">
            <span className={`inline-block h-2 w-2 rounded-full ${CRITERION_META[k].color}`} aria-hidden="true" />
            <dt>{CRITERION_META[k].short}</dt>
            <dd className={`font-semibold tabular-nums ${onDark ? "text-white" : "text-neutral-900"}`}>{result.breakdown[k].toFixed(1)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Step 4: the hat thinks, then announces the ranking. */
export function Ceremony({ ranked, weights, advanced, onEditRules, onLoans }: Props) {
  const [phase, setPhase] = useState<"pondering" | "revealed">("pondering");
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("revealed");
      return;
    }
    setPhase("pondering");
    const t = window.setTimeout(() => setPhase("revealed"), 2800);
    return () => window.clearTimeout(t);
  }, [round]);

  const passing = ranked.filter((r) => !r.result.excluded);
  const excluded = ranked.filter((r) => r.result.excluded);
  const [winner, runnerUp] = passing;
  const rulesOn = advanced.filtersEnabled || advanced.salaryCurveEnabled;

  // The factor the student weighted most, for the hat's commentary.
  const topValue = useMemo(() => {
    const w = normalizeWeights(weights);
    return CRITERIA.reduce((best, k) => (w[k] > w[best] ? k : best), CRITERIA[0]);
  }, [weights]);

  const close = winner && runnerUp && winner.result.total - runnerUp.result.total < 1.5;
  const hatLine =
    phase === "pondering"
      ? `Hmm, let me think. You care a lot about ${CRITERION_META[topValue].label.toLowerCase()}, I can tell. Weighing every specialty now...`
      : !winner
        ? "No specialty passes your must-haves. Loosen a rule and I'll try again."
        : close
          ? `That was close. ${runnerUp.name} was right behind, so look at both. But my pick is clear.`
          : "I've decided. Here's your match.";

  return (
    <RoomFrame
      step="ceremony"
      title="Your match"
      subtitle="Built entirely from your own priorities, ratings and rules."
      hatLine={hatLine}
      pondering={phase === "pondering"}
      hero={
        <div aria-live="polite" className="mx-auto mt-8 max-w-2xl text-center">
          {phase === "pondering" ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-white/30 border-t-white" aria-hidden="true" />
              <p className="text-sm font-medium text-white/80">Thinking</p>
              <button type="button" onClick={() => setPhase("revealed")} className="text-sm text-white/70 underline underline-offset-2">
                Skip
              </button>
            </div>
          ) : winner ? (
            <div key={round} className="reveal">
              <p className="text-sm font-medium text-white/75">Your top match</p>
              <h2 className="mt-1 text-4xl font-semibold tracking-tight sm:text-6xl">{winner.name || "Untitled"}</h2>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-medium ring-1 ring-white/25">
                {winner.result.total.toFixed(1)} out of 100
              </p>
              <div className="mx-auto mt-6 max-w-lg rounded-2xl bg-white/10 p-4 text-left ring-1 ring-white/20 backdrop-blur">
                <BreakdownBar result={winner.result} name={winner.name} onDark />
              </div>
              {winner.dataKey && TRAINING_YEARS[winner.dataKey] && (
                <button type="button" onClick={() => onLoans(winner.dataKey!)} className="btn-secondary mt-5">
                  When would I pay off my loans? →
                </button>
              )}
            </div>
          ) : (
            <button type="button" onClick={onEditRules} className="btn-secondary">
              Edit must-haves
            </button>
          )}
        </div>
      }
    >
      {phase === "revealed" && (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
            <p className="text-neutral-600">
              <span className="font-semibold text-neutral-900">A decision aid, not advice.</span> This ranking comes only from your own inputs.
              Talk with mentors and residents, and trust what you learn on rotations.
            </p>
            <p className="flex items-center gap-2 text-neutral-500">
              {rulesOn ? "Must-haves are on." : "No must-haves set."}
              <button type="button" onClick={onEditRules} className="font-medium text-neutral-900 underline underline-offset-2">
                {rulesOn ? "Change" : "Add"}
              </button>
            </p>
          </div>

          {passing.length > 0 && (
            <section aria-labelledby="rank-heading" className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
                <h2 id="rank-heading" className="font-semibold">Full ranking</h2>
                <span className="text-sm text-neutral-500">{passing.length} specialties</span>
              </div>
              <ol className="divide-y divide-neutral-100">
                {passing.map((r, i) => (
                  <li key={`${r.id}-${round}`} className="rise px-5 py-4" style={{ ["--delay" as string]: `${Math.min(i, 10) * 0.04}s` }}>
                    <div className="mb-2 flex items-center gap-3">
                      <span
                        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums ${
                          i === 0 ? "bg-[#5a52e6] text-white" : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="flex-1 font-medium">{r.name || "Untitled"}</span>
                      <span className="text-lg font-semibold tabular-nums">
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
            </section>
          )}

          {excluded.length > 0 && (
            <section aria-labelledby="excluded-heading" className="card overflow-hidden">
              <div className="border-b border-neutral-100 px-5 py-4">
                <h2 id="excluded-heading" className="font-semibold">Ruled out by your must-haves ({excluded.length})</h2>
              </div>
              <ul className="divide-y divide-neutral-100">
                {excluded.map((r) => (
                  <li key={r.id} className="px-5 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-neutral-500 line-through decoration-neutral-300">{r.name || "Untitled"}</span>
                      <span className="text-sm tabular-nums text-neutral-400">would score {r.result.total.toFixed(1)}</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-sm text-neutral-600">
                      {r.result.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="text-center">
            <button type="button" onClick={() => setRound((n) => n + 1)} className="btn-secondary">
              Ask the hat again
            </button>
          </div>
        </div>
      )}
    </RoomFrame>
  );
}
