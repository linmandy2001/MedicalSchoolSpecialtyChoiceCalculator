import { CRITERIA, normalizeWeights, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import { toWholePercents } from "../format";
import { RoomFrame } from "./RoomFrame";

interface Props {
  weights: Weights;
  onChange: (w: Weights) => void;
  onReset: () => void;
}

/** Step 1: weights, shown as five potion vials and a mixed cauldron bar. */
export function Scales({ weights, onChange, onReset }: Props) {
  const percents = toWholePercents(normalizeWeights(weights), CRITERIA);
  const allZero = CRITERIA.every((k) => weights[k] <= 0);
  const maxPct = Math.max(...CRITERIA.map((k) => percents[k]), 1);

  return (
    <RoomFrame
      eyebrow="Door I"
      title="Chamber of Scales"
      hatLine="Every healer is driven by different things. Pour more into the vials you care about most. I shall measure the mixture, and the shares always add to one hundred."
    >
      {/* Vials */}
      <div aria-hidden="true" className="mx-auto flex max-w-xl items-end justify-center gap-3 sm:gap-6">
        {CRITERIA.map((k) => {
          const meta = CRITERION_META[k];
          const fill = (percents[k] / maxPct) * 100;
          return (
            <div key={k} className="flex flex-col items-center">
              <div className="h-3 w-5 rounded-t-sm bg-[#6b4524] ring-1 ring-black/40" />
              <div className="relative h-28 w-12 overflow-hidden rounded-b-[999px] rounded-t-lg border-2 border-parchment-200/70 bg-white/5 shadow-[inset_0_0_12px_rgba(255,255,255,0.15)] sm:h-36 sm:w-14">
                <div
                  className="absolute inset-x-0 bottom-0 transition-[height] duration-500 ease-out"
                  style={{ height: `${fill}%`, background: `linear-gradient(180deg, ${meta.hex}cc, ${meta.hex})`, boxShadow: `0 0 18px ${meta.hex}` }}
                />
                <div className="absolute left-1.5 top-2 h-2/3 w-1.5 rounded-full bg-white/25" />
              </div>
              <span className="font-display mt-2 text-lg font-bold text-gold-200 tabular-nums">{percents[k]}%</span>
              <span className="text-xs text-parchment-200/80">{meta.short}</span>
            </div>
          );
        })}
      </div>

      <ul className="mx-auto grid max-w-3xl gap-4 sm:grid-cols-2">
        {CRITERIA.map((k, i) => {
          const meta = CRITERION_META[k];
          const id = `weight-${k}`;
          return (
            <li key={k} className={`parchment rounded-xl p-4 ${i === CRITERIA.length - 1 ? "sm:col-span-2" : ""}`}>
              <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="min-w-0">
                  <span className="font-display block text-xs uppercase tracking-widest text-ink-500">{meta.epithet}</span>
                  <span className="text-xl font-semibold">
                    <span aria-hidden="true" style={{ color: meta.hex }} className="mr-1.5">{meta.glyph}</span>
                    {meta.label}
                  </span>
                </label>
                <span className="font-display text-2xl font-bold tabular-nums" style={{ color: meta.hex }} aria-live="polite">
                  {percents[k]}%
                </span>
              </div>
              <p id={`${id}-help`} className="text-sm text-ink-700">{meta.help}</p>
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
                className="magic mt-3 w-full"
                style={{ ["--pct" as string]: `${weights[k] * 10}%`, ["--fill" as string]: meta.hex }}
              />
              <div className="flex justify-between text-xs italic text-ink-500" aria-hidden="true">
                <span>Matters not</span>
                <span>Matters greatly</span>
              </div>
            </li>
          );
        })}
      </ul>

      {allZero && (
        <p className="parchment mx-auto max-w-xl rounded-lg p-3 text-center italic">
          Every vial is empty, so the hat will weigh all five equally.
        </p>
      )}

      <div className="text-center">
        <button type="button" onClick={onReset} className="btn-ghost rounded-full px-4 py-1.5 text-sm">
          Empty the vials (equal weights)
        </button>
      </div>
    </RoomFrame>
  );
}
