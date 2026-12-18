import { useId, useState } from "react";
import { CRITERIA, MANDY_STYLE_CONFIG, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import { blankFilter, DEFAULT_ADVANCED, fromConfig, type AdvancedState, type FilterForm } from "../advanced";

interface Props {
  value: AdvancedState;
  onChange: (a: AdvancedState) => void;
}

const selectCls = "rounded border border-slate-300 bg-white px-2 py-1";
const numCls = "w-16 rounded border border-slate-300 bg-white px-2 py-1 text-center tabular-nums";

function CriterionSelect({ value, onChange, label }: { value: CriterionKey; onChange: (k: CriterionKey) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as CriterionKey)} className={selectCls}>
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
      className={numCls}
    />
  );
}

export function AdvancedPanel({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const set = (patch: Partial<AdvancedState>) => onChange({ ...value, ...patch });
  const setFilter = (id: string, patch: Partial<FilterForm>) =>
    set({ filters: value.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const active = value.filtersEnabled || value.salaryCurveEnabled;
  const thresholdRating = 1 + 9 * value.salaryAt;

  return (
    <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-medium"
        >
          <span>
            Advanced options
            {active && <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-800">on</span>}
          </span>
          <span aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
        </button>
      </h3>

      <div id={panelId} hidden={!open} className="space-y-6 border-t border-slate-200 px-4 py-4 text-sm">
        <p className="text-slate-600">
          By default the score is a plain weighted sum. These options change how the score is calculated.
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onChange(fromConfig(MANDY_STYLE_CONFIG))} className="rounded bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700">
            Use my preset
          </button>
          <button type="button" onClick={() => onChange({ ...DEFAULT_ADVANCED, filters: [blankFilter()] })} className="rounded border border-slate-300 px-3 py-1.5 hover:bg-slate-50">
            Back to simple weighted sum
          </button>
        </div>

        {/* Must-have filters */}
        <fieldset className="space-y-3">
          <legend className="font-semibold">Must-have filters</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={value.filtersEnabled} onChange={(e) => set({ filtersEnabled: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
            Exclude specialties that miss a minimum
          </label>
          {value.filtersEnabled && (
            <ul className="space-y-3">
              {value.filters.map((f, i) => (
                <li key={f.id} className="space-y-2 rounded-md bg-slate-50 p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <CriterionSelect label={`Filter ${i + 1} criterion`} value={f.criterion} onChange={(k) => setFilter(f.id, { criterion: k })} />
                    <span>at least</span>
                    <Rating label={`Filter ${i + 1} minimum`} value={f.min} onChange={(n) => setFilter(f.id, { min: n })} />
                    <button
                      type="button"
                      onClick={() => set({ filters: value.filters.filter((x) => x.id !== f.id) })}
                      className="ml-auto text-slate-500 underline hover:text-red-700"
                      aria-label={`Remove filter ${i + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={f.unlessEnabled} onChange={(e) => setFilter(f.id, { unlessEnabled: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
                      unless
                    </label>
                    <CriterionSelect label={`Filter ${i + 1} exception criterion`} value={f.unlessCriterion} onChange={(k) => setFilter(f.id, { unlessCriterion: k })} />
                    <span>is at least</span>
                    <Rating label={`Filter ${i + 1} exception minimum`} value={f.unlessAtLeast} onChange={(n) => setFilter(f.id, { unlessAtLeast: n })} />
                  </div>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => set({ filters: [...value.filters, blankFilter()] })} className="text-indigo-700 underline hover:text-indigo-900">
                  + Add another filter
                </button>
              </li>
            </ul>
          )}
        </fieldset>

        {/* Salary threshold curve */}
        <fieldset className="space-y-3">
          <legend className="font-semibold">Salary threshold</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={value.salaryCurveEnabled} onChange={(e) => set({ salaryCurveEnabled: e.target.checked })} className="h-4 w-4 accent-indigo-600" />
            Salary adds little until it reaches a level, then counts a lot
          </label>
          {value.salaryCurveEnabled && (
            <div className="space-y-4 rounded-md bg-slate-50 p-3">
              <label className="block">
                <span className="flex justify-between">
                  <span>Kicks in at salary rating</span>
                  <span className="tabular-nums font-medium">{thresholdRating.toFixed(1)}</span>
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.05}
                  value={value.salaryAt}
                  aria-valuetext={`salary rating ${thresholdRating.toFixed(1)}`}
                  onChange={(e) => set({ salaryAt: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>
              <label className="block">
                <span className="flex justify-between">
                  <span>Share of salary's value earned by reaching it</span>
                  <span className="tabular-nums font-medium">{Math.round(value.salaryFloor * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={value.salaryFloor}
                  aria-valuetext={`${Math.round(value.salaryFloor * 100)} percent`}
                  onChange={(e) => set({ salaryFloor: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>
              <p className="text-xs text-slate-500">
                Below the threshold, salary earns at most {Math.round(value.salaryFloor * 100)}% of its weight. Above it,
                the rest of salary's weight is earned quickly up to a rating of 10.
              </p>
            </div>
          )}
        </fieldset>
      </div>
    </section>
  );
}
