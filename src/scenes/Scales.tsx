import { CRITERIA, normalizeWeights, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import { toWholePercents } from "../format";
import { RoomFrame } from "./RoomFrame";

interface Props {
  weights: Weights;
  onChange: (w: Weights) => void;
  onReset: () => void;
}

/** Step 1: weights. One slider per criterion, with live shares that always total 100%. */
export function Scales({ weights, onChange, onReset }: Props) {
  const percents = toWholePercents(normalizeWeights(weights), CRITERIA);
  const allZero = CRITERIA.every((k) => weights[k] <= 0);

  return (
    <RoomFrame
      step="scales"
      title="Priorities"
      subtitle="Slide each factor to show how much it matters. The shares always add up to 100%."
      hatLine="Every doctor is driven by different things. Tell me what you care about most, and I'll weigh every specialty the same way."
      hero={
        <div className="mx-auto mt-8 max-w-2xl" aria-hidden="true">
          <div className="flex h-3 overflow-hidden rounded-full bg-white/60 ring-1 ring-black/5">
            {CRITERIA.map((k) => (
              <div key={k} className={`${CRITERION_META[k].color} transition-[width] duration-500`} style={{ width: `${percents[k]}%` }} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-neutral-700">
            {CRITERIA.map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${CRITERION_META[k].color}`} />
                {CRITERION_META[k].short} <span className="font-semibold tabular-nums">{percents[k]}%</span>
              </span>
            ))}
          </div>
        </div>
      }
    >
      <div className="card mx-auto max-w-3xl divide-y divide-neutral-100">
        {CRITERIA.map((k) => {
          const meta = CRITERION_META[k];
          const id = `weight-${k}`;
          return (
            <div key={k} className="p-5 sm:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="flex items-center gap-2 font-semibold">
                  <span className={`h-2.5 w-2.5 rounded-full ${meta.color}`} aria-hidden="true" />
                  {meta.label}
                </label>
                <span className="text-2xl font-semibold tabular-nums tracking-tight" aria-live="polite">
                  {percents[k]}%
                </span>
              </div>
              <p id={`${id}-help`} className="mt-0.5 text-sm text-neutral-500">
                {meta.help}
              </p>
              <input
                id={id}
                type="range"
                min={0}
                max={10}
                step={1}
                value={weights[k]}
                aria-describedby={`${id}-help`}
                aria-valuetext={`${weights[k]} out of 10, ${percents[k]} percent of the total`}
                onChange={(e) => onChange({ ...weights, [k]: Number(e.target.value) })}
                className="slider mt-4 w-full"
                style={{ ["--pct" as string]: `${weights[k] * 10}%`, ["--fill" as string]: meta.hex }}
              />
              <div className="mt-1 flex justify-between text-xs text-neutral-400" aria-hidden="true">
                <span>Doesn't matter</span>
                <span>Matters a lot</span>
              </div>
            </div>
          );
        })}
      </div>

      {allZero && (
        <p className="mx-auto max-w-3xl rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          Every slider is at zero, so all five factors count equally.
        </p>
      )}

      <div className="text-center">
        <button type="button" onClick={onReset} className="btn-secondary">
          Reset to equal weights
        </button>
      </div>
    </RoomFrame>
  );
}
