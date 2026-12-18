import { useId, useState } from "react";
import { CRITERIA, MANDY_STYLE_CONFIG, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import { blankFilter, DEFAULT_ADVANCED, fromConfig, type AdvancedState, type FilterForm } from "../advanced";

interface Props {
  value: AdvancedState;
  onChange: (a: AdvancedState) => void;
}

const fieldCls = "rounded-md border border-ink-500/40 bg-parchment-50 px-2 py-1 text-ink-900";

function CriterionSelect({ value, onChange, label }: { value: CriterionKey; onChange: (k: CriterionKey) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as CriterionKey)} className={fieldCls}>
      {CRITERIA.map((k) => (
        <option key={k} value={k}>{CRITERION_META[k].short}</option>
      ))}
    </select>
  );
}

function Rating({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <input
      type="number"
      min={1}
      max={10}
      step={1}
      aria-label={label}
      value={value}
      onChange={(e) => {
        const n = Number(e.target.value);
        if (e.target.value !== "" && n >= 1 && n <= 10) onChange(n);
      }}
      className={`${fieldCls} w-16 text-center tabular-nums`}
    />
  );
}

/** Advanced options, collapsed by default: must-have filters, salary threshold curve, and the preset. */
export function Grimoire({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const set = (patch: Partial<AdvancedState>) => onChange({ ...value, ...patch });
  const setFilter = (id: string, patch: Partial<FilterForm>) =>
    set({ filters: value.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const active = value.filtersEnabled || value.salaryCurveEnabled;
  const thresholdRating = 1 + 9 * value.salaryAt;

  return (
    <section className="mx-auto max-w-3xl">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="group flex w-full items-center gap-4 rounded-xl border-2 border-[#2a1607] bg-gradient-to-br from-[#5a2b18] via-[#4a2213] to-[#2c130a] px-4 py-3 text-left shadow-[0_12px_30px_-10px_rgba(0,0,0,0.8),inset_0_0_0_3px_rgba(201,154,46,0.35)]"
        >
          <span
            aria-hidden="true"
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-gold-500 bg-gradient-to-b from-gold-300 to-gold-600 text-lg text-[#2c130a] transition-transform ${open ? "rotate-90" : ""}`}
          >
            {open ? "🗝" : "🔒"}
          </span>
          <span className="flex-1">
            <span className="font-display block text-lg font-bold tracking-wide text-gold-200">The Locked Grimoire</span>
            <span className="block text-sm italic text-parchment-200/80">Advanced rules: must-haves, a salary threshold, and a preset</span>
          </span>
          {active && <span className="font-display rounded-full bg-gold-400/20 px-2.5 py-0.5 text-xs tracking-widest text-gold-200">ACTIVE</span>}
          <span aria-hidden="true" className={`text-gold-300 transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </button>
      </h2>

      <div id={panelId} hidden={!open} className="parchment mt-2 space-y-6 rounded-xl p-4 sm:p-6">
        <p className="italic text-ink-700">
          Normally the hat simply adds up your weighted ratings. These older spells change how it judges.
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onChange(fromConfig(MANDY_STYLE_CONFIG))} className="font-display rounded-md bg-wax px-4 py-2 text-sm tracking-wide text-parchment-50 shadow hover:brightness-110">
            Use my preset
          </button>
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_ADVANCED, filters: [blankFilter()] })}
            className="font-display rounded-md border border-ink-500/50 px-4 py-2 text-sm tracking-wide hover:bg-ink-900/5"
          >
            Back to the simple weighted sum
          </button>
        </div>

        <fieldset className="space-y-3">
          <legend className="font-display text-lg font-bold">Must-haves</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={value.filtersEnabled} onChange={(e) => set({ filtersEnabled: e.target.checked })} className="h-5 w-5 accent-wax" />
            Turn away specialties that miss a minimum
          </label>
          {value.filtersEnabled && (
            <ul className="space-y-3">
              {value.filters.map((f, i) => (
                <li key={f.id} className="space-y-2 rounded-lg border border-dashed border-ink-500/40 bg-parchment-50/60 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <CriterionSelect label={`Rule ${i + 1} criterion`} value={f.criterion} onChange={(k) => setFilter(f.id, { criterion: k })} />
                    <span>at least</span>
                    <Rating label={`Rule ${i + 1} minimum`} value={f.min} onChange={(n) => setFilter(f.id, { min: n })} />
                    <button
                      type="button"
                      onClick={() => set({ filters: value.filters.filter((x) => x.id !== f.id) })}
                      className="ml-auto text-sm text-ink-500 underline decoration-dotted hover:text-wax"
                      aria-label={`Remove rule ${i + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={f.unlessEnabled} onChange={(e) => setFilter(f.id, { unlessEnabled: e.target.checked })} className="h-5 w-5 accent-wax" />
                      unless
                    </label>
                    <CriterionSelect label={`Rule ${i + 1} exception criterion`} value={f.unlessCriterion} onChange={(k) => setFilter(f.id, { unlessCriterion: k })} />
                    <span>is at least</span>
                    <Rating label={`Rule ${i + 1} exception minimum`} value={f.unlessAtLeast} onChange={(n) => setFilter(f.id, { unlessAtLeast: n })} />
                  </div>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => set({ filters: [...value.filters, blankFilter()] })} className="text-wax underline decoration-dotted">
                  + Add another must-have
                </button>
              </li>
            </ul>
          )}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-display text-lg font-bold">The Golden Threshold</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={value.salaryCurveEnabled} onChange={(e) => set({ salaryCurveEnabled: e.target.checked })} className="h-5 w-5 accent-wax" />
            Salary counts for little until it reaches a level, then counts a lot
          </label>
          {value.salaryCurveEnabled && (
            <div className="space-y-4 rounded-lg border border-dashed border-ink-500/40 bg-parchment-50/60 p-3">
              <label className="block">
                <span className="flex justify-between">
                  <span>Kicks in at salary rating</span>
                  <span className="font-display font-bold tabular-nums">{thresholdRating.toFixed(1)}</span>
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={value.salaryAt}
                  aria-valuetext={`salary rating ${thresholdRating.toFixed(1)}`}
                  onChange={(e) => set({ salaryAt: Number(e.target.value) })}
                  className="magic mt-2 w-full"
                  style={{ ["--pct" as string]: `${((value.salaryAt - 0.05) / 0.9) * 100}%`, ["--fill" as string]: CRITERION_META.salary.hex }}
                />
              </label>
              <label className="block">
                <span className="flex justify-between">
                  <span>Share of salary's weight earned by reaching it</span>
                  <span className="font-display font-bold tabular-nums">{Math.round(value.salaryFloor * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={value.salaryFloor}
                  aria-valuetext={`${Math.round(value.salaryFloor * 100)} percent`}
                  onChange={(e) => set({ salaryFloor: Number(e.target.value) })}
                  className="magic mt-2 w-full"
                  style={{ ["--pct" as string]: `${value.salaryFloor * 100}%`, ["--fill" as string]: CRITERION_META.salary.hex }}
                />
              </label>
              <p className="text-sm italic text-ink-700">
                Below the threshold, salary earns at most {Math.round(value.salaryFloor * 100)}% of its weight. Above it, the rest is
                earned quickly up to a rating of 10.
              </p>
            </div>
          )}
        </fieldset>
      </div>
    </section>
  );
}
