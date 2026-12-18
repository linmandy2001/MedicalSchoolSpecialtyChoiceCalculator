import { CRITERIA, normalizeWeights, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import { toWholePercents } from "../format";

interface Props {
  weights: Weights;
  onChange: (w: Weights) => void;
  onReset: () => void;
}

export function WeightsScreen({ weights, onChange, onReset }: Props) {
  const percents = toWholePercents(normalizeWeights(weights), CRITERIA);
  const allZero = CRITERIA.every((k) => weights[k] <= 0);

  return (
    <section aria-labelledby="weights-heading" className="space-y-6">
      <header className="space-y-1">
        <h2 id="weights-heading" className="text-xl font-semibold">How much does each thing matter to you?</h2>
        <p className="text-sm text-slate-600">
          Drag each slider. The percentages show each criterion's share of the final score and always add up to 100%.
        </p>
      </header>

      <ul className="space-y-5">
        {CRITERIA.map((k) => {
          const meta = CRITERION_META[k];
          const id = `weight-${k}`;
          return (
            <li key={k} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="font-medium">
                  <span className={`mr-2 inline-block h-3 w-3 rounded-sm align-middle ${meta.color}`} aria-hidden="true" />
                  {meta.label}
                </label>
                <span className="tabular-nums text-lg font-semibold" aria-live="polite">
                  {percents[k]}%
                </span>
              </div>
              <p id={`${id}-help`} className="mt-0.5 text-xs text-slate-500">{meta.help}</p>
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
                className="mt-3 w-full accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-400" aria-hidden="true">
                <span>Doesn't matter</span>
                <span>Matters a lot</span>
              </div>
            </li>
          );
        })}
      </ul>

      {allZero && (
        <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-800">
          Every slider is at zero, so all criteria are weighted equally.
        </p>
      )}

      <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
        {CRITERIA.map((k) => (
          <div key={k} className={CRITERION_META[k].color} style={{ width: `${percents[k]}%` }} />
        ))}
      </div>

      <button type="button" onClick={onReset} className="text-sm text-indigo-700 underline hover:text-indigo-900">
        Reset weights to equal
      </button>
    </section>
  );
}
