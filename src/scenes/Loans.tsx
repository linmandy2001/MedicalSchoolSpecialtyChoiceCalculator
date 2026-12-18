import { useEffect, useMemo, useState } from "react";
import { ageWhenNetWorthReaches, DEFAULT_LOAN_INPUTS, netWorthAt, projectLoans } from "../finance";
import { SALARY_SOURCE, SALARY_USD, formatUsdK } from "../data/salary";
import { TRAINING_YEARS } from "../data/training";
import { DEFAULT_LOAN_SETTINGS, formatAge, formatMoney, toLoanInputs, type LoanSettings } from "../loans";
import { HatSays } from "../magic/HatSays";
import { NetWorthChart } from "./NetWorthChart";

const END_AGE = DEFAULT_LOAN_INPUTS.endAge;
const CHART_END_AGE = 50;
const KEYS = Object.keys(TRAINING_YEARS).filter((k) => SALARY_USD[k]);

interface Props {
  value: LoanSettings;
  onChange: (next: LoanSettings) => void;
  /** Specialty to show first if the student hasn't picked one (their top match). */
  suggested?: string;
}

type SortKey = "name" | "years" | "salary" | "debt" | "payoff" | "million" | "at50";

/** Number input that lets the student type freely and commits valid numbers. */
function NumberField(props: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  onChange: (n: number) => void;
}) {
  const { id, label, hint, value, min, max, step, prefix, suffix, onChange } = props;
  const [text, setText] = useState(String(value));
  useEffect(() => {
    setText((t) => (Number(t) === value ? t : String(value)));
  }, [value]);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-neutral-800">
        {label}
      </label>
      <div className="mt-1 flex items-center rounded-xl bg-white ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-neutral-900">
        {prefix && <span className="pl-3 text-neutral-500">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={text}
          aria-describedby={hint ? `${id}-hint` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
          onBlur={() => setText(String(value))}
          className="w-full min-w-0 bg-transparent px-3 py-2 tabular-nums outline-none"
        />
        {suffix && <span className="whitespace-nowrap pr-3 text-sm text-neutral-500">{suffix}</span>}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-neutral-500">
          {hint}
        </p>
      )}
    </div>
  );
}

/** Loan payoff and net worth reference: inputs, a chart for one specialty, and a cheat sheet for all. */
export function Loans({ value, onChange, suggested }: Props) {
  const set = <K extends keyof LoanSettings>(k: K) => (v: LoanSettings[K]) => onChange({ ...value, [k]: v });
  const inputs = useMemo(() => toLoanInputs(value), [value]);

  const selected = KEYS.includes(value.selected) ? value.selected : suggested && KEYS.includes(suggested) ? suggested : "Internal Medicine";

  // Optional what-if overrides for the selected specialty only.
  const [override, setOverride] = useState<{ key: string; salary?: number; years?: number }>({ key: selected });
  const ov = override.key === selected ? override : { key: selected };
  const dataSalary = SALARY_USD[selected].usd;
  const dataYears = TRAINING_YEARS[selected].years;
  const salary = ov.salary ?? dataSalary;
  const years = ov.years ?? dataYears;

  const projection = useMemo(() => projectLoans(inputs, years, salary), [inputs, years, salary]);
  const millionAge = ageWhenNetWorthReaches(projection, 1_000_000);
  const chartPoints = projection.points.filter((p) => p.age <= Math.max(CHART_END_AGE, value.gradAge + years + 8));

  const rows = useMemo(
    () =>
      KEYS.map((name) => {
        const p = projectLoans(inputs, TRAINING_YEARS[name].years, SALARY_USD[name].usd);
        return {
          name,
          years: TRAINING_YEARS[name].years,
          salary: SALARY_USD[name].usd,
          debt: p.debtAtAttending,
          payoff: p.payoffAge,
          million: ageWhenNetWorthReaches(p, 1_000_000),
          at50: netWorthAt(p, 50) ?? 0,
        };
      }),
    [inputs],
  );

  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "payoff", dir: 1 });
  const sorted = useMemo(() => {
    const val = (r: (typeof rows)[number]) => (sort.key === "name" ? r.name : (r[sort.key] ?? Infinity));
    return [...rows].sort((a, b) => {
      const va = val(a), vb = val(b);
      const c = typeof va === "string" ? va.localeCompare(vb as string) : (va as number) - (vb as number);
      return c * sort.dir || a.name.localeCompare(b.name);
    });
  }, [rows, sort]);

  const pick = (name: string) => {
    onChange({ ...value, selected: name });
    document.getElementById("loan-chart")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hatLine =
    projection.payoffAge === null
      ? `As a ${selected} doctor, these loans aren't gone by ${END_AGE}. Try setting aside more of your pay.`
      : `As a ${selected} doctor, your ${formatMoney(value.loans)} in loans would be gone at about ${formatAge(projection.payoffAge, END_AGE)}.`;

  const assumptions = `${formatMoney(value.loans)} in loans at ${value.ratePct}% from age ${value.gradAge}; ${
    value.residencyMonthly ? `$${value.residencyMonthly}/month paid in residency` : "nothing paid in residency"
  }; ${value.savePct}% of attending pay to loans, then invested at ${value.returnPct}%.`;

  const Th = ({ k, children, className = "" }: { k: SortKey; children: string; className?: string }) => (
    <th scope="col" aria-sort={sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={`px-3 py-2 font-medium ${className}`}>
      <button
        type="button"
        onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? (-s.dir as 1 | -1) : 1 }))}
        className="inline-flex items-center gap-1 rounded hover:text-neutral-900"
      >
        {children}
        <span aria-hidden="true" className="text-neutral-400">
          {sort.key === k ? (sort.dir === 1 ? "↑" : "↓") : ""}
        </span>
      </button>
    </th>
  );

  return (
    <section aria-labelledby="loans-title" className="space-y-6">
      <div className="mesh-mint print-hide overflow-hidden rounded-[2rem] px-5 py-8 text-neutral-900 sm:px-10 sm:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-neutral-500">Reference · Loan calculator</p>
          <h1 id="loans-title" className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl" tabIndex={-1} data-scene-heading>
            When will your loans be gone?
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-neutral-600">
            Enter what you owe. See the age each specialty pays off its loans and starts building wealth.
          </p>
        </div>
        <div className="mx-auto mt-8 max-w-xl">
          <HatSays text={hatLine} />
        </div>
      </div>

      <div className="print-hide grid gap-6 lg:grid-cols-[320px_1fr]">
        <form className="card space-y-4 p-5" onSubmit={(e) => e.preventDefault()} aria-labelledby="loan-inputs-title">
          <div className="flex items-center justify-between">
            <h2 id="loan-inputs-title" className="text-lg font-semibold tracking-tight">
              Your loans
            </h2>
            <button type="button" onClick={() => onChange({ ...DEFAULT_LOAN_SETTINGS, selected: value.selected })} className="text-sm text-neutral-500 underline underline-offset-2 hover:text-neutral-900">
              Reset
            </button>
          </div>
          <NumberField id="loan-amount" label="Loans when you graduate" prefix="$" value={value.loans} min={0} max={2_000_000} step={5000} onChange={set("loans")} />
          <NumberField id="loan-rate" label="Interest rate" suffix="% a year" value={value.ratePct} min={0} max={20} step={0.1} onChange={set("ratePct")} hint="Federal grad loans for 2025-26: 7.94% (Direct Unsubsidized), 8.94% (Grad PLUS)." />
          <NumberField id="grad-age" label="Age when you finish med school" value={value.gradAge} min={20} max={50} step={1} onChange={set("gradAge")} />
          <NumberField id="res-pay" label="Paid toward loans in residency" prefix="$" suffix="/ month" value={value.residencyMonthly} min={0} max={10_000} step={50} onChange={set("residencyMonthly")} hint="0 means interest piles up until you're an attending." />
          <NumberField id="save-pct" label="Share of attending pay set aside" suffix="% of gross" value={value.savePct} min={1} max={80} step={1} onChange={set("savePct")} hint="Goes to loans first. Once they're paid, it's invested." />
          <NumberField id="return-pct" label="Investment return" suffix="% a year" value={value.returnPct} min={0} max={15} step={0.5} onChange={set("returnPct")} />
        </form>

        <div id="loan-chart" className="card scroll-mt-28 p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1">
              <label htmlFor="loan-specialty" className="block text-sm font-medium text-neutral-800">
                Specialty
              </label>
              <select
                id="loan-specialty"
                value={selected}
                onChange={(e) => onChange({ ...value, selected: e.target.value })}
                className="mt-1 w-full rounded-xl bg-white px-3 py-2 ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-neutral-900"
              >
                {KEYS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-36">
              <label htmlFor="what-if-salary" className="block text-sm font-medium text-neutral-800">
                Salary {ov.salary !== undefined && <span className="font-normal text-neutral-500">(yours)</span>}
              </label>
              <div className="mt-1 flex items-center rounded-xl ring-1 ring-black/10 focus-within:ring-2 focus-within:ring-neutral-900">
                <span className="pl-3 text-neutral-500">$</span>
                <input
                  id="what-if-salary"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={5000}
                  value={salary}
                  onChange={(e) => e.target.value !== "" && setOverride({ ...ov, salary: Math.max(0, Number(e.target.value)) })}
                  className="w-full min-w-0 bg-transparent px-2 py-2 tabular-nums outline-none"
                />
              </div>
            </div>
            <div className="w-28">
              <label htmlFor="what-if-years" className="block text-sm font-medium text-neutral-800">
                Training yrs
              </label>
              <input
                id="what-if-years"
                type="number"
                inputMode="numeric"
                min={0}
                max={15}
                value={years}
                onChange={(e) => e.target.value !== "" && setOverride({ ...ov, years: Math.min(15, Math.max(0, Math.round(Number(e.target.value)))) })}
                className="mt-1 w-full rounded-xl px-3 py-2 tabular-nums ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            {ov.salary !== undefined || ov.years !== undefined ? (
              <>
                What-if numbers for this chart only.{" "}
                <button type="button" onClick={() => setOverride({ key: selected })} className="font-medium text-neutral-900 underline underline-offset-2">
                  ↺ Use data ({formatUsdK(dataSalary)}, {dataYears} yrs)
                </button>
              </>
            ) : (
              <>
                Average pay from the {SALARY_SOURCE.name}. Typical training length{TRAINING_YEARS[selected].note ? `: ${TRAINING_YEARS[selected].note.toLowerCase()}` : ""}. Edit either for a what-if.
              </>
            )}
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Loans paid off at", projection.payoffAge === null ? `After ${END_AGE}` : `Age ${formatAge(projection.payoffAge, END_AGE)}`],
              ["Owed when training ends", formatMoney(projection.debtAtAttending)],
              ["First $1M net worth", millionAge === null ? `After ${END_AGE}` : `Age ${formatAge(millionAge, END_AGE)}`],
              ["Net worth at 50", formatMoney(netWorthAt(projection, 50) ?? 0)],
            ].map(([label, v]) => (
              <div key={label} className="rounded-2xl bg-neutral-50 p-3 ring-1 ring-black/5">
                <dt className="text-xs text-neutral-500">{label}</dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-neutral-500">
            Your net worth turns positive the year your loans are paid off, because every dollar set aside goes to loans first.
          </p>

          <div className="mt-4">
            <NetWorthChart points={chartPoints} trainingYears={years} payoffAge={projection.payoffAge} millionAge={millionAge} specialty={selected} />
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Cheat sheet: every specialty</h2>
            <p className="mt-1 max-w-2xl text-sm text-neutral-600">{assumptions}</p>
          </div>
          <button type="button" onClick={() => window.print()} className="btn-secondary print-hide">
            Print cheat sheet
          </button>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Loan payoff and net worth by specialty. Select a specialty name to chart it. Column headers sort.</caption>
            <thead className="text-left text-neutral-500">
              <tr className="border-b border-black/10">
                <Th k="name">Specialty</Th>
                <Th k="years" className="text-right">Training</Th>
                <Th k="salary" className="text-right">Avg pay</Th>
                <Th k="debt" className="text-right">Owed after training</Th>
                <Th k="payoff" className="text-right">Loans paid off</Th>
                <Th k="million" className="text-right">$1M net worth</Th>
                <Th k="at50" className="text-right">Net worth at 50</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const on = r.name === selected;
                return (
                  <tr key={r.name} className={`border-b border-black/5 last:border-0 ${on ? "bg-[#f0effd]" : ""}`}>
                    <th scope="row" className="px-3 py-2 text-left font-medium">
                      <button type="button" onClick={() => pick(r.name)} aria-pressed={on} className="text-left hover:underline">
                        {r.name}
                      </button>
                    </th>
                    <td className="px-3 py-2 text-right tabular-nums">{r.years} yrs</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatUsdK(r.salary)}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatMoney(r.debt)}</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums">{r.payoff === null ? `After ${END_AGE}` : `Age ${formatAge(r.payoff, END_AGE)}`}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{r.million === null ? `After ${END_AGE}` : `Age ${formatAge(r.million, END_AGE)}`}</td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatMoney(r.at50)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-neutral-500">
          A rough reference, not financial advice. Pay is the specialty average from the {SALARY_SOURCE.name}, held flat with no raises. Training years are
          typical program lengths; research years, fellowships and part-time work change the picture. Taxes, living costs, loan forgiveness (such as PSLF)
          and refinancing are left out, so set the share of pay set aside to what you'd really save after tax.
        </p>
      </div>
    </section>
  );
}
