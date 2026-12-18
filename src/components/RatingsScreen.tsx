import { useState } from "react";
import { CRITERIA, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";

interface Props {
  specialties: Specialty[];
  onChange: (s: Specialty[]) => void;
  onReset: () => void;
}

function RatingCell({ value, label, onCommit }: { value: number; label: string; onCommit: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      inputMode="numeric"
      min={1}
      max={10}
      step={1}
      aria-label={label}
      value={draft ?? String(value)}
      onChange={(e) => {
        const text = e.target.value;
        setDraft(text);
        const n = Number(text);
        if (text !== "" && Number.isInteger(n) && n >= 1 && n <= 10) onCommit(n);
      }}
      onBlur={() => setDraft(null)}
      className="w-14 rounded border border-slate-300 bg-white px-2 py-1 text-center tabular-nums focus:border-indigo-500"
    />
  );
}

export function RatingsScreen({ specialties, onChange, onReset }: Props) {
  const [newName, setNewName] = useState("");

  const setRating = (id: string, k: CriterionKey, n: number) =>
    onChange(specialties.map((s) => (s.id === id ? { ...s, ratings: { ...s.ratings, [k]: n } } : s)));
  const rename = (id: string, name: string) =>
    onChange(specialties.map((s) => (s.id === id ? { ...s, name } : s)));
  const remove = (id: string) => onChange(specialties.filter((s) => s.id !== id));
  const add = () => {
    const name = newName.trim();
    if (!name) return;
    onChange([
      ...specialties,
      {
        id: `custom-${Date.now().toString(36)}`,
        name,
        ratings: { passion: 5, lifestyle: 5, salary: 5, prestige: 5, path: 5 },
      },
    ]);
    setNewName("");
  };

  return (
    <section aria-labelledby="ratings-heading" className="space-y-4">
      <header className="space-y-2">
        <h2 id="ratings-heading" className="text-xl font-semibold">Rate each specialty from 1 to 10</h2>
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <strong>These are editable starting guesses, not facts.</strong> The sample ratings are rough and subjective.
          Change any number to match what you have learned. Passion starts at 5 everywhere because only you can rate it.
        </div>
        <ul className="grid gap-x-4 gap-y-1 text-xs text-slate-600 sm:grid-cols-2">
          {CRITERIA.map((k) => (
            <li key={k}>
              <strong className="text-slate-800">{CRITERION_META[k].short}:</strong> {CRITERION_META[k].help}
            </li>
          ))}
        </ul>
      </header>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <caption className="sr-only">Specialty ratings, 1 to 10 for each criterion</caption>
          <thead className="bg-slate-100 text-left">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-slate-100 px-3 py-2">Specialty</th>
              {CRITERIA.map((k) => (
                <th key={k} scope="col" className="px-2 py-2 text-center" title={CRITERION_META[k].help}>
                  {CRITERION_META[k].short}
                </th>
              ))}
              <th scope="col" className="px-2 py-2"><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {specialties.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 odd:bg-white even:bg-slate-50">
                <th scope="row" className="sticky left-0 z-10 bg-inherit px-3 py-1.5 text-left font-normal">
                  <input
                    type="text"
                    value={s.name}
                    aria-label="Specialty name"
                    onChange={(e) => rename(s.id, e.target.value)}
                    className="w-44 rounded border border-transparent bg-transparent px-1 py-1 hover:border-slate-300 focus:border-indigo-500 sm:w-64"
                  />
                </th>
                {CRITERIA.map((k) => (
                  <td key={k} className="px-2 py-1.5 text-center">
                    <RatingCell
                      value={s.ratings[k]}
                      label={`${s.name}, ${CRITERION_META[k].label}`}
                      onCommit={(n) => setRating(s.id, k, n)}
                    />
                  </td>
                ))}
                <td className="px-2 py-1.5 text-center">
                  <button
                    type="button"
                    onClick={() => remove(s.id)}
                    aria-label={`Remove ${s.name}`}
                    className="rounded px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-700"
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
        className="flex flex-wrap items-end gap-2"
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
            className="mt-1 w-64 rounded border border-slate-300 px-2 py-1.5"
          />
        </label>
        <button type="submit" className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50" disabled={!newName.trim()}>
          Add
        </button>
        <button
          type="button"
          onClick={() => {
            if (confirm("Replace all your ratings with the sample defaults?")) onReset();
          }}
          className="ml-auto text-sm text-indigo-700 underline hover:text-indigo-900"
        >
          Reset to sample defaults
        </button>
      </form>
    </section>
  );
}
