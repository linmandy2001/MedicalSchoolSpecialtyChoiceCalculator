import { useState } from "react";
import { CRITERIA, type CriterionKey } from "../scoring";
import { CRITERION_META } from "../criteria";
import type { Specialty } from "../defaults";
import { RoomFrame } from "./RoomFrame";
import { formatUsdK, SALARY_RATING_RANGE, SALARY_SOURCE, SALARY_USD } from "../data/salary";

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
      className="h-9 w-11 rounded-md border border-ink-500/30 bg-parchment-50/80 text-center text-lg tabular-nums text-ink-900 shadow-inner focus:border-wax"
    />
  );
}

/** Step 2: the ratings grid, as an old ledger. */
export function Ledger({ specialties, onChange, onReset }: Props) {
  const [newName, setNewName] = useState("");

  const setRating = (id: string, k: CriterionKey, n: number) =>
    onChange(specialties.map((s) => (s.id === id ? { ...s, ratings: { ...s.ratings, [k]: n } } : s)));
  const rename = (id: string, name: string) => onChange(specialties.map((s) => (s.id === id ? { ...s, name } : s)));
  const remove = (id: string) => onChange(specialties.filter((s) => s.id !== id));
  const add = () => {
    const name = newName.trim();
    if (!name) return;
    onChange([
      ...specialties,
      { id: `custom-${Date.now().toString(36)}`, name, ratings: { passion: 5, lifestyle: 5, salary: 5, prestige: 5, path: 5 } },
    ]);
    setNewName("");
  };

  return (
    <RoomFrame
      eyebrow="Door II"
      title="The Ledger"
      hatLine="This dusty ledger was scribbled by students before you, so trust it only as far as you would trust gossip in the common room. Cross out and rewrite most of it. The gold Salary column is different: those figures come from a real survey of physicians' pay. And Passion? Only you can fill that column."
    >
      <div className="parchment ledger mx-auto max-w-4xl rounded-2xl p-3 sm:p-6">
        <div className="mb-4 rounded-lg border border-wax/40 bg-wax/10 p-3 text-ink-900">
          <strong className="font-display tracking-wide text-wax">Editable guesses, not facts.</strong> The sample ratings are rough and
          subjective. Change any number to match what you learn on rotations and from mentors. Passion starts at 5 everywhere.
        </div>

        <div className="mb-4 rounded-lg border border-gold-500/50 bg-gold-400/10 p-3 text-ink-900">
          <strong className="font-display tracking-wide text-gold-600">Salary comes from real data.</strong> Each specialty's average
          pay is from the{" "}
          <a href={SALARY_SOURCE.url} target="_blank" rel="noreferrer" className="text-wax underline decoration-dotted">
            {SALARY_SOURCE.name}
          </a>
          . {SALARY_SOURCE.detail} It is converted to a rating where 1 ={" "}
          {formatUsdK(SALARY_RATING_RANGE.low)} or less and 10 = {formatUsdK(SALARY_RATING_RANGE.high)} or more, and it can't be edited.
          Specialties you add yourself get a salary you rate.
        </div>

        <dl className="mb-4 grid gap-x-6 gap-y-1 text-sm text-ink-700 sm:grid-cols-2">
          {CRITERIA.map((k) => (
            <div key={k}>
              <dt className="inline font-semibold" style={{ color: CRITERION_META[k].hex }}>
                {CRITERION_META[k].glyph} {CRITERION_META[k].short}:
              </dt>{" "}
              <dd className="inline">{CRITERION_META[k].help}</dd>
            </div>
          ))}
        </dl>

        <div className="overflow-x-auto rounded-lg border border-ink-500/30">
          <table className="w-full min-w-[600px] border-collapse">
            <caption className="sr-only">Specialty ratings, 1 to 10 for each criterion</caption>
            <thead>
              <tr className="font-display border-b-2 border-ink-700/50 bg-parchment-200/80 text-sm">
                <th scope="col" className="sticky left-0 z-10 bg-parchment-200 px-3 py-2 text-left">Specialty</th>
                {CRITERIA.map((k) => (
                  <th key={k} scope="col" className="px-1 py-2 text-center" title={CRITERION_META[k].help}>
                    <span aria-hidden="true" style={{ color: CRITERION_META[k].hex }}>{CRITERION_META[k].glyph} </span>
                    {CRITERION_META[k].short}
                  </th>
                ))}
                <th scope="col" className="px-2 py-2"><span className="sr-only">Remove</span></th>
              </tr>
            </thead>
            <tbody>
              {specialties.map((s) => (
                <tr key={s.id} className="border-b border-dashed border-ink-500/25 bg-parchment-100 even:bg-parchment-200/40">
                  <th scope="row" className="sticky left-0 z-10 bg-inherit px-2 py-1 text-left font-normal">
                    <input
                      type="text"
                      value={s.name}
                      aria-label="Specialty name"
                      onChange={(e) => rename(s.id, e.target.value)}
                      className="w-40 rounded border border-transparent bg-transparent px-1 py-1 text-lg italic hover:border-ink-500/30 focus:border-wax sm:w-64"
                    />
                  </th>
                  {CRITERIA.map((k) => {
                    const pay = k === "salary" && s.dataKey ? SALARY_USD[s.dataKey] : undefined;
                    return (
                      <td key={k} className="px-1 py-1 text-center">
                        {pay ? (
                          <span
                            className="inline-flex h-11 w-14 flex-col items-center justify-center rounded-md bg-gold-400/15 leading-tight ring-1 ring-gold-500/40"
                            title={`${formatUsdK(pay.usd)} average (${SALARY_SOURCE.name}). Fixed from data.`}
                          >
                            <span className="text-lg tabular-nums">{s.ratings.salary.toFixed(1)}</span>
                            <span className="text-[0.7rem] tabular-nums text-ink-500">
                              {formatUsdK(pay.usd)}
                              <span className="sr-only"> average salary, from data, not editable</span>
                            </span>
                          </span>
                        ) : (
                          <RatingCell value={s.ratings[k]} label={`${s.name}, ${CRITERION_META[k].label}`} onCommit={(n) => setRating(s.id, k, n)} />
                        )}
                      </td>
                    );
                  })}
                  <td className="px-1 py-1 text-center">
                    <button
                      type="button"
                      onClick={() => remove(s.id)}
                      aria-label={`Strike out ${s.name}`}
                      title="Strike out"
                      className="rounded px-2 py-1 text-ink-500 hover:bg-wax/10 hover:text-wax"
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
          className="mt-5 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <label className="flex flex-col">
            <span className="font-display text-sm tracking-wide">Inscribe a new specialty</span>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Allergy and Immunology"
              className="mt-1 w-64 rounded-md border border-ink-500/40 bg-parchment-50 px-2 py-1.5 italic"
            />
          </label>
          <button type="submit" disabled={!newName.trim()} className="font-display rounded-md bg-ink-900 px-4 py-2 text-sm tracking-wide text-gold-200 hover:bg-ink-700 disabled:opacity-40">
            Add to ledger
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm("Replace all your ratings with the sample defaults?")) onReset();
            }}
            className="ml-auto text-sm text-ink-700 underline decoration-dotted hover:text-wax"
          >
            Restore the original ledger
          </button>
        </form>
      </div>
    </RoomFrame>
  );
}
