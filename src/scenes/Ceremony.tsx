import { useEffect, useMemo, useState } from "react";
import { CRITERIA, normalizeWeights, type ScoreResult, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";
import type { AdvancedState } from "../advanced";
import { prefersReducedMotion } from "../magic/useTypewriter";
import { RoomFrame } from "./RoomFrame";
import { TRAINING_YEARS } from "../data/training";
import { SpecialtyIcon } from "../magic/SpecialtyIcon";

const CONFETTI_COLORS = ["#8b5cf6", "#ec4899", "#f59e0b", "#10b981", "#38bdf8", "#f43f5e"];

/** A one-off burst of confetti behind the reveal. Skipped entirely with reduced motion. */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const angle = (i / 36) * Math.PI * 2 + Math.random() * 0.3;
        const dist = 140 + Math.random() * 220;
        return {
          x: `${Math.cos(angle) * dist}px`,
          y: `${Math.sin(angle) * dist * 0.8 + 60}px`,
          r: `${Math.round(Math.random() * 720 - 360)}deg`,
          d: `${(Math.random() * 0.25).toFixed(2)}s`,
          c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        };
      }),
    [],
  );
  if (prefersReducedMotion()) return null;
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} style={{ ["--x" as string]: p.x, ["--y" as string]: p.y, ["--r" as string]: p.r, ["--d" as string]: p.d, ["--c" as string]: p.c }} />
      ))}
    </div>
  );
}

type Ranked = Specialty & { result: ScoreResult };

interface Props {
  ranked: Ranked[];
  weights: Weights;
  advanced: AdvancedState;
  onEditRules: () => void;
  /** Open the loan calculator for a specialty with salary data. */
  onLoans: (dataKey: string) => void;
}

function BreakdownBar({ result, name }: { result: ScoreResult; name: string }) {
  const summary = CRITERIA.map((k) => `${CRITERION_META[k].short} ${result.breakdown[k].toFixed(1)}`).join(", ");
  return (
    <div>
      <div
        className={`flex h-2.5 w-full overflow-hidden rounded-full bg-neutral-100`}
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
      <dl className={`mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-500`}>
        {CRITERIA.map((k) => (
          <div key={k} className="flex items-center gap-1">
            <span className={`inline-block h-2 w-2 rounded-full ${CRITERION_META[k].color}`} aria-hidden="true" />
            <dt>{CRITERION_META[k].short}</dt>
            <dd className={`font-semibold tabular-nums text-neutral-900`}>{result.breakdown[k].toFixed(1)}</dd>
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
      celebrate={phase === "revealed" && !!winner}
      hero={
        <div aria-live="polite" className="mx-auto mt-8 max-w-2xl text-center">
          {phase === "pondering" ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-violet-200 border-t-violet-600" aria-hidden="true" />
              <p className="text-sm font-medium text-neutral-600">Thinking</p>
              <button type="button" onClick={() => setPhase("revealed")} className="text-sm text-neutral-600 underline underline-offset-2">
                Skip
              </button>
            </div>
          ) : winner ? (
            <div key={round} className="reveal relative">
              <Confetti />
              <div className="pop relative mx-auto w-fit">
                <span className="absolute inset-0 -m-3 rounded-[2.2rem] bg-white/70 blur-md" aria-hidden="true" />
                <SpecialtyIcon
                  name={winner.name}
                  dataKey={winner.dataKey}
                  className="relative h-24 w-24 rounded-[1.75rem] ring-4 ring-white sm:h-28 sm:w-28"
                  iconClassName="h-12 w-12 sm:h-14 sm:w-14"
                />
              </div>
              <p className="relative mt-5 text-sm font-medium text-neutral-600">Your top match</p>
              <h2 className="text-candy relative mt-1 pb-1 text-4xl font-semibold tracking-tight sm:text-6xl">{winner.name || "Untitled"}</h2>
              <p className="relative mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-semibold shadow-sm ring-1 ring-black/5">
                {winner.result.total.toFixed(1)} out of 100
              </p>
              <div className="relative mx-auto mt-6 max-w-lg rounded-2xl bg-white/85 p-4 text-left shadow-sm ring-1 ring-black/5 backdrop-blur">
                <BreakdownBar result={winner.result} name={winner.name} />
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
                          i === 0 ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white" : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <SpecialtyIcon name={r.name} dataKey={r.dataKey} className="h-9 w-9 rounded-xl" />
                      <span className="flex-1 font-medium">{r.name || "Untitled"}</span>
                      <span className="text-lg font-semibold tabular-nums">
                        {r.result.total.toFixed(1)}
                        <span className="sr-only"> out of 100</span>
                      </span>
                    </div>
                    <div className="sm:pl-[5.75rem]">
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
