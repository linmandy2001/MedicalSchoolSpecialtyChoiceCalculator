import { CRITERIA, MANDY_STYLE_CONFIG, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import { blankFilter, DEFAULT_ADVANCED, fromConfig, type AdvancedState, type FilterForm } from "../advanced";

interface Props {
  value: AdvancedState;
  onChange: (a: AdvancedState) => void;
}

const fieldCls = "rounded-full bg-neutral-50 px-3 py-1.5 text-sm ring-1 ring-black/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900";

function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="font-semibold">{label}</p>
        <p className="mt-0.5 text-sm text-neutral-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-neutral-900" : "bg-neutral-200"}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-[left] ${checked ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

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

/** Advanced options: must-have filters, salary threshold curve, and the preset. */
export function Grimoire({ value, onChange }: Props) {
  const set = (patch: Partial<AdvancedState>) => onChange({ ...value, ...patch });
  const setFilter = (id: string, patch: Partial<FilterForm>) =>
    set({ filters: value.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const thresholdRating = 1 + 9 * value.salaryAt;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="font-semibold">Quick setup</p>
          <p className="text-sm text-neutral-500">Load the creator's preset, or turn everything off.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onChange(fromConfig(MANDY_STYLE_CONFIG))} className="btn-primary">
            Use my preset
          </button>
          <button type="button" onClick={() => onChange({ ...DEFAULT_ADVANCED, filters: [blankFilter()] })} className="btn-secondary">
            Clear rules
          </button>
        </div>
      </div>

      <div className="card space-y-4 p-5 sm:p-6">
        <Switch
          checked={value.filtersEnabled}
          onChange={(v) => set({ filtersEnabled: v })}
          label="Must-haves"
          description="Rule out specialties that miss a minimum, with an optional exception."
        />
        {value.filtersEnabled && (
          <ul className="space-y-3">
            {value.filters.map((f, i) => (
              <li key={f.id} className="space-y-3 rounded-2xl bg-neutral-50 p-4 text-sm ring-1 ring-black/5">
                <div className="flex flex-wrap items-center gap-2">
                  <CriterionSelect label={`Rule ${i + 1} criterion`} value={f.criterion} onChange={(k) => setFilter(f.id, { criterion: k })} />
                  <span>at least</span>
                  <Rating label={`Rule ${i + 1} minimum`} value={f.min} onChange={(n) => setFilter(f.id, { min: n })} />
                  <button
                    type="button"
                    onClick={() => set({ filters: value.filters.filter((x) => x.id !== f.id) })}
                    className="ml-auto text-neutral-500 hover:text-red-600"
                    aria-label={`Remove rule ${i + 1}`}
                  >
                    Remove
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-2">
                    <input type="checkbox" checked={f.unlessEnabled} onChange={(e) => setFilter(f.id, { unlessEnabled: e.target.checked })} className="h-4 w-4 accent-neutral-900" />
                    unless
                  </label>
                  <CriterionSelect label={`Rule ${i + 1} exception criterion`} value={f.unlessCriterion} onChange={(k) => setFilter(f.id, { unlessCriterion: k })} />
                  <span>is at least</span>
                  <Rating label={`Rule ${i + 1} exception minimum`} value={f.unlessAtLeast} onChange={(n) => setFilter(f.id, { unlessAtLeast: n })} />
                </div>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => set({ filters: [...value.filters, blankFilter()] })} className="btn-secondary">
                + Add rule
              </button>
            </li>
          </ul>
        )}
      </div>

      <div className="card space-y-4 p-5 sm:p-6">
        <Switch
          checked={value.salaryCurveEnabled}
          onChange={(v) => set({ salaryCurveEnabled: v })}
          label="Salary threshold"
          description="Salary counts for little until it reaches a level, then counts a lot."
        />
        {value.salaryCurveEnabled && (
          <div className="space-y-5 rounded-2xl bg-neutral-50 p-4 text-sm ring-1 ring-black/5">
            <label className="block">
              <span className="flex justify-between">
                <span>Kicks in at salary rating</span>
                <span className="font-semibold tabular-nums">{thresholdRating.toFixed(1)}</span>
              </span>
              <input
                type="range"
                min={0.05}
                max={0.95}
                step={0.05}
                value={value.salaryAt}
                aria-valuetext={`salary rating ${thresholdRating.toFixed(1)}`}
                onChange={(e) => set({ salaryAt: Number(e.target.value) })}
                className="slider mt-3 w-full"
                style={{ ["--pct" as string]: `${((value.salaryAt - 0.05) / 0.9) * 100}%`, ["--fill" as string]: CRITERION_META.salary.hex }}
              />
            </label>
            <label className="block">
              <span className="flex justify-between">
                <span>Share of salary's weight earned by reaching it</span>
                <span className="font-semibold tabular-nums">{Math.round(value.salaryFloor * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={value.salaryFloor}
                aria-valuetext={`${Math.round(value.salaryFloor * 100)} percent`}
                onChange={(e) => set({ salaryFloor: Number(e.target.value) })}
                className="slider mt-3 w-full"
                style={{ ["--pct" as string]: `${value.salaryFloor * 100}%`, ["--fill" as string]: CRITERION_META.salary.hex }}
              />
            </label>
            <p className="text-neutral-500">
              Below the threshold, salary earns at most {Math.round(value.salaryFloor * 100)}% of its weight. Above it, the rest is
              earned quickly up to a rating of 10.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
