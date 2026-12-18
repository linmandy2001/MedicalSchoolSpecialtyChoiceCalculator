import { useEffect, useMemo, useState } from "react";
import { CRITERIA, normalizeWeights, type ScoreResult, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";
import type { AdvancedState } from "../advanced";
import { prefersReducedMotion } from "../magic/useTypewriter";
import { RoomFrame } from "./RoomFrame";

type Ranked = Specialty & { result: ScoreResult };

interface Props {
  ranked: Ranked[];
  weights: Weights;
  advanced: AdvancedState;
  onEditRules: () => void;
}

function BreakdownBar({ result, name, dark = false }: { result: ScoreResult; name: string; dark?: boolean }) {
  const summary = CRITERIA.map((k) => `${CRITERION_META[k].short} ${result.breakdown[k].toFixed(1)}`).join(", ");
  return (
    <div>
      <div
        className={`flex h-3.5 w-full overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-ink-900/10"} shadow-inner`}
        role="img"
        aria-label={`${name} breakdown out of 100: ${summary}`}
      >
        {CRITERIA.map((k) => (
          <div
            key={k}
            className={`${CRITERION_META[k].color} border-r border-black/20 last:border-r-0`}
            style={{ width: `${result.breakdown[k]}%` }}
            title={`${CRITERION_META[k].label}: ${result.breakdown[k].toFixed(1)} points`}
          />
        ))}
      </div>
      <dl className={`mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-sm ${dark ? "text-parchment-200/80" : "text-ink-700"}`}>
        {CRITERIA.map((k) => (
          <div key={k} className="flex items-center gap-1">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${CRITERION_META[k].color}`} aria-hidden="true" />
            <dt>{CRITERION_META[k].short}</dt>
            <dd className={`font-semibold tabular-nums ${dark ? "text-gold-200" : "text-ink-900"}`}>{result.breakdown[k].toFixed(1)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = 110 + (i % 3) * 40;
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist * 0.6, delay: (i % 4) * 0.08 };
});

/** Step 3: the hat ponders, then announces the ranking. */
export function Ceremony({ ranked, weights, advanced, onEditRules }: Props) {
  const [phase, setPhase] = useState<"pondering" | "revealed">("pondering");
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("revealed");
      return;
    }
    setPhase("pondering");
    const t = window.setTimeout(() => setPhase("revealed"), 3200);
    return () => window.clearTimeout(t);
  }, [round]);

  const passing = ranked.filter((r) => !r.result.excluded);
  const excluded = ranked.filter((r) => r.result.excluded);
  const [winner, runnerUp] = passing;

  // Which value the student weighted most, for the hat's commentary.
  const topValue = useMemo(() => {
    const w = normalizeWeights(weights);
    return CRITERIA.reduce((best, k) => (w[k] > w[best] ? k : best), CRITERIA[0]);
  }, [weights]);

  const close = winner && runnerUp && winner.result.total - runnerUp.result.total < 1.5;
  const hatLine =
    phase === "pondering"
      ? `Hmm, let me see. Oh, I sense a strong pull toward ${CRITERION_META[topValue].epithet}. Yes, yes, I can feel it. And what else is rattling about in there...`
      : !winner
        ? "Not one specialty survives your must-haves! Return to the Grimoire and loosen your rules, then let me try again."
        : close
          ? `It was close, very close, but I have decided. ${runnerUp.name} called to you nearly as loudly, mind you.`
          : `I have decided, and the hat is never shy. Behold your calling!`;

  return (
    <RoomFrame eyebrow="Door IV" title="The Matching Ceremony" hatLine={hatLine} pondering={phase === "pondering"}>
      <div aria-live="polite" className="mx-auto max-w-3xl">
        {phase === "pondering" ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="relative h-24 w-24" aria-hidden="true">
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-gold-500/70 [animation-duration:4s]" />
              <div className="absolute inset-4 animate-spin rounded-full border-2 border-dotted border-gold-400 [animation-direction:reverse] [animation-duration:2.5s]" />
              <div className="absolute inset-0 grid place-items-center text-3xl text-gold-600">✧</div>
            </div>
            <p className="font-display tracking-[0.3em] text-gold-600">THE HAT IS THINKING</p>
            <button type="button" onClick={() => setPhase("revealed")} className="text-sm text-ink-500 underline decoration-dotted">
              Skip to the verdict
            </button>
          </div>
        ) : winner ? (
          <div className="relative overflow-visible py-6 text-center">
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2">
              {SPARKS.map((s, i) => (
                <span
                  key={`${round}-${i}`}
                  className="sparkle absolute block h-2 w-2 rounded-full bg-gold-400 shadow-[0_0_10px_#e4bd5a]"
                  style={{ ["--x" as string]: `${s.x}px`, ["--y" as string]: `${s.y}px`, ["--delay" as string]: `${s.delay}s` }}
                />
              ))}
            </div>
            <p className="font-display text-sm uppercase tracking-[0.5em] text-gold-600">Your calling is</p>
            <h2 key={round} className="reveal font-fancy gold-text mt-3 text-4xl leading-tight drop-shadow-[0_2px_12px_rgba(228,189,90,0.5)] sm:text-6xl">
              {winner.name || "Untitled"}!
            </h2>
            <p className="font-display mt-3 text-xl text-ink-900">
              {winner.result.total.toFixed(1)} <span className="text-base text-ink-500">out of 100</span>
            </p>
            <div className="mx-auto mt-5 max-w-xl parchment rounded-xl p-4 text-left glow-pulse">
              <BreakdownBar result={winner.result} name={winner.name} />
            </div>
          </div>
        ) : null}
      </div>

      {phase === "revealed" && (
        <div className="mx-auto max-w-3xl space-y-8">
          <p className="parchment rounded-xl p-4 text-center italic">
            The hat's verdict is built only from <strong>your own weights and ratings</strong>. It is a decision aid to help you think,
            not career advice. Talk with mentors and residents, and trust what you learn on rotations.
          </p>

          <p className="text-center text-sm text-ink-700">
            {advanced.filtersEnabled || advanced.salaryCurveEnabled
              ? "Your Grimoire rules are in effect."
              : "Judged by your weights alone. No Grimoire rules are set."}{" "}
            <button type="button" onClick={onEditRules} className="text-wax underline decoration-dotted">
              {advanced.filtersEnabled || advanced.salaryCurveEnabled ? "Change rules" : "Add rules"}
            </button>
          </p>

          {passing.length > 0 && (
            <section aria-labelledby="rank-heading">
              <h2 id="rank-heading" className="font-display mb-4 text-center text-2xl font-bold text-ink-900">
                The Full Proclamation
              </h2>
              <ol className="space-y-3">
                {passing.map((r, i) => (
                  <li
                    key={`${r.id}-${round}`}
                    className={`rise parchment rounded-xl p-4 ${i === 0 ? "ring-2 ring-gold-400" : ""}`}
                    style={{ ["--delay" as string]: `${Math.min(i, 10) * 0.06}s` }}
                  >
                    <div className="mb-2 flex items-center gap-3">
                      <span
                        className={`font-display grid h-10 w-10 shrink-0 place-items-center rounded-full text-lg font-bold ${
                          i === 0
                            ? "bg-gradient-to-b from-gold-300 to-gold-600 text-ink-900 shadow-[0_0_12px_rgba(228,189,90,0.8)]"
                            : i < 3
                              ? "bg-ink-900 text-gold-200"
                              : "border border-ink-500/50 text-ink-700"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className="flex-1 text-xl font-semibold">{r.name || "Untitled"}</span>
                      <span className="font-display text-2xl font-bold tabular-nums">
                        {r.result.total.toFixed(1)}
                        <span className="sr-only"> out of 100</span>
                      </span>
                    </div>
                    <div className="sm:pl-[3.25rem]">
                      <BreakdownBar result={r.result} name={r.name} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {excluded.length > 0 && (
            <section aria-labelledby="excluded-heading" className="space-y-3">
              <h2 id="excluded-heading" className="font-display text-center text-xl font-bold text-ink-900">
                Turned Away at the Door ({excluded.length})
              </h2>
              <p className="text-center text-sm italic text-ink-500">These failed one of your must-haves.</p>
              <ul className="space-y-2">
                {excluded.map((r) => (
                  <li key={r.id} className="rounded-xl border border-dashed border-ink-500/30 bg-white/70 p-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-lg text-ink-700 line-through decoration-wax decoration-2">{r.name || "Untitled"}</span>
                      <span className="text-sm tabular-nums text-ink-500">would score {r.result.total.toFixed(1)}</span>
                    </div>
                    <ul className="mt-1 space-y-0.5 text-sm text-ink-700">
                      {r.result.reasons.map((reason) => (
                        <li key={reason} className="flex gap-2">
                          <span aria-hidden="true" className="text-wax">✦</span>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="text-center">
            <button type="button" onClick={() => setRound((n) => n + 1)} className="btn-ghost rounded-full px-5 py-2">
              Ask the hat again
            </button>
          </div>
        </div>
      )}
    </RoomFrame>
  );
}
