import { useState } from "react";
import { CRITERIA, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";
import { formatUsdK, SALARY_RATING_RANGE, SALARY_SOURCE, SALARY_USD } from "../data/salary";
import { RoomFrame } from "./RoomFrame";
import { SpecialtyIcon } from "../magic/SpecialtyIcon";

interface Props {
  specialties: Specialty[];
  onChange: (s: Specialty[]) => void;
  onReset: () => void;
}

const cellCls =
  "h-9 w-12 rounded-lg bg-neutral-50 text-center tabular-nums text-neutral-900 ring-1 ring-black/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900";

function RatingCell({ value, label, onCommit, autoFocus }: { value: number; label: string; onCommit: (n: number) => void; autoFocus?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      inputMode="decimal"
      min={1}
      max={10}
      step={1}
      aria-label={label}
      autoFocus={autoFocus}
      value={draft ?? String(value)}
      onChange={(e) => {
        const text = e.target.value;
        setDraft(text);
        const n = Number(text);
        if (text !== "" && Number.isFinite(n) && n >= 1 && n <= 10) onCommit(n);
      }}
      onBlur={() => setDraft(null)}
      className={cellCls}
    />
  );
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.5 2.5l3 3L6 13H3v-3z" />
    </svg>
  );
}

/** Step 2: the ratings grid. Salary comes from data and can be overridden per specialty. */
export function Ledger({ specialties, onChange, onReset }: Props) {
  const [newName, setNewName] = useState("");
  const [justUnlocked, setJustUnlocked] = useState<string | null>(null);

  const update = (id: string, f: (s: Specialty) => Specialty) => onChange(specialties.map((s) => (s.id === id ? f(s) : s)));
  const setRating = (id: string, k: CriterionKey, n: number) => update(id, (s) => ({ ...s, ratings: { ...s.ratings, [k]: n } }));
  const rename = (id: string, name: string) => update(id, (s) => ({ ...s, name }));
  const remove = (id: string) => onChange(specialties.filter((s) => s.id !== id));
  const editSalary = (id: string) => {
    update(id, (s) => ({ ...s, salaryCustom: true }));
    setJustUnlocked(id);
  };
  const useDataSalary = (id: string) => update(id, (s) => ({ ...s, salaryCustom: false }));
  const add = () => {
    const name = newName.trim();
    if (!name) return;
    onChange([
      ...specialties,
      { id: `custom-${Date.now().toString(36)}`, name, ratings: { passion: 5, lifestyle: 5, salary: 5, prestige: 5, path: 5 } },
    ]);
    setNewName("");
  };

  const customCount = specialties.filter((s) => s.salaryCustom).length;

  return (
    <RoomFrame
      step="ledger"
      title="Ratings"
      subtitle="Rate each specialty from 1 to 10. Salary is filled in from real data, and you can change anything."
      hatLine="These starting numbers are rough guesses from students before you, so change them as you learn on rotations. Salary is different: it comes from a real survey of physicians' pay. Passion? Only you can fill that in."
    >
      <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
        <div className="card p-5">
          <p className="font-semibold">Editable guesses, not facts</p>
          <p className="mt-1 text-sm text-neutral-600">
            Lifestyle, prestige and path ratings are rough and subjective. Passion starts at 5 everywhere.
          </p>
        </div>
        <div className="card p-5">
          <p className="flex items-center gap-2 font-semibold">
            <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" aria-hidden="true" />
            Salary from real data
          </p>
          <p className="mt-1 text-sm text-neutral-600">
            Average pay from the{" "}
            <a href={SALARY_SOURCE.url} target="_blank" rel="noreferrer" className="font-medium text-neutral-900 underline underline-offset-2">
              {SALARY_SOURCE.name}
            </a>
            . {SALARY_SOURCE.detail} 1 = {formatUsdK(SALARY_RATING_RANGE.low)} or less, 10 = {formatUsdK(SALARY_RATING_RANGE.high)} or more. Tap{" "}
            <span className="whitespace-nowrap font-medium">Edit</span> to use your own number instead.
          </p>
        </div>
      </div>

      <div className="card ratings mx-auto max-w-5xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <caption className="sr-only">Specialty ratings, 1 to 10 for each criterion</caption>
            <thead>
              <tr className="border-b border-neutral-100 text-left text-xs font-medium text-neutral-500">
                <th scope="col" className="sticky left-0 z-10 bg-white px-4 py-3">Specialty</th>
                {CRITERIA.map((k) => (
                  <th key={k} scope="col" className="px-2 py-3 text-center" title={CRITERION_META[k].help}>
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${CRITERION_META[k].color}`} aria-hidden="true" />
                      {CRITERION_META[k].short}
                    </span>
                  </th>
                ))}
                <th scope="col" className="px-2 py-3"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {specialties.map((s) => (
                <tr key={s.id} className="bg-white hover:bg-neutral-50/60">
                  <th scope="row" className="sticky left-0 z-10 bg-inherit px-3 py-2 text-left font-normal">
                    <div className="flex items-center gap-2">
                    <SpecialtyIcon name={s.name} dataKey={s.dataKey} className="hidden h-8 w-8 rounded-lg sm:grid" />
                    <input
                      type="text"
                      value={s.name}
                      aria-label="Specialty name"
                      onChange={(e) => rename(s.id, e.target.value)}
                      className="w-44 rounded-lg px-2 py-1.5 font-medium text-neutral-900 hover:bg-neutral-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900 sm:w-64"
                    />
                    </div>
                  </th>
                  {CRITERIA.map((k) => {
                    const pay = k === "salary" && s.dataKey ? SALARY_USD[s.dataKey] : undefined;
                    if (pay && !s.salaryCustom) {
                      return (
                        <td key={k} className="px-2 py-2 text-center">
                          <div className="inline-flex items-center gap-1">
                            <span
                              className="inline-flex h-10 w-14 flex-col items-center justify-center rounded-lg bg-amber-50 leading-tight ring-1 ring-amber-200"
                              title={`${formatUsdK(pay.usd)} average (${SALARY_SOURCE.name})`}
                            >
                              <span className="font-semibold tabular-nums">{s.ratings.salary.toFixed(1)}</span>
                              <span className="text-[0.68rem] tabular-nums text-amber-800">{formatUsdK(pay.usd)}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => editSalary(s.id)}
                              aria-label={`Edit salary for ${s.name}`}
                              title="Use my own salary rating"
                              className="grid h-7 w-7 place-items-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                            >
                              <PencilIcon />
                            </button>
                          </div>
                        </td>
                      );
                    }
                    return (
                      <td key={k} className="px-2 py-2 text-center">
                        <div className="inline-flex items-center gap-1">
                          <RatingCell
                            value={s.ratings[k]}
                            label={`${s.name}, ${CRITERION_META[k].label}`}
                            onCommit={(n) => setRating(s.id, k, n)}
                            autoFocus={k === "salary" && justUnlocked === s.id}
                          />
                          {pay && (
                            <button
                              type="button"
                              onClick={() => useDataSalary(s.id)}
                              aria-label={`Use data salary for ${s.name} (${formatUsdK(pay.usd)})`}
                              title={`Back to data: ${formatUsdK(pay.usd)}`}
                              className="grid h-7 w-7 place-items-center rounded-full text-amber-600 hover:bg-amber-50"
                            >
                              ↺
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => remove(s.id)}
                      aria-label={`Remove ${s.name}`}
                      className="grid h-8 w-8 place-items-center rounded-full text-neutral-400 hover:bg-red-50 hover:text-red-600"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form
          className="flex flex-wrap items-end gap-3 border-t border-neutral-100 p-4"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <label className="flex flex-col text-sm">
            <span className="font-medium">Add a specialty</span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Allergy and Immunology"
              className="mt-1 w-64 rounded-full bg-neutral-50 px-4 py-2 ring-1 ring-black/10 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900"
            />
          </label>
          <button type="submit" disabled={!newName.trim()} className="btn-primary disabled:opacity-40">
            Add
          </button>
          <div className="ml-auto flex flex-wrap gap-2">
            {customCount > 0 && (
              <button
                type="button"
                onClick={() => onChange(specialties.map((s) => ({ ...s, salaryCustom: false })))}
                className="btn-secondary"
              >
                Use data for all salaries ({customCount} edited)
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (confirm("Replace all your ratings with the sample defaults?")) onReset();
              }}
              className="btn-secondary"
            >
              Reset all
            </button>
          </div>
        </form>
      </div>
    </RoomFrame>
  );
}
