import { CRITERIA, normalizeWeights, type ScoreResult, type Weights } from "../scoring";
import { CRITERION_META } from "../criteria";
import { toWholePercents } from "../format";
import type { Specialty } from "../defaults";
import { Hat } from "../magic/Hat";
import { MdDoBadge, Rod } from "../magic/Rod";
import { SALARY_SOURCE } from "../data/salary";
import { SpecialtyIcon } from "../magic/SpecialtyIcon";
import { STEPS, type SceneId } from "./scenes";

interface Props {
  visited: SceneId[];
  go: (s: SceneId) => void;
  weights: Weights;
  top?: Specialty & { result: ScoreResult };
}

/** Landing page: hero with the hat, live preview cards, and the four steps. */
export function Home({ visited, go, weights, top }: Props) {
  const percents = toWholePercents(normalizeWeights(weights), CRITERIA);

  return (
    <div className="space-y-10">
      <section className="mesh-lavender relative overflow-hidden rounded-[2rem] px-5 pb-8 pt-10 sm:px-10 sm:pt-14">
        <div className="mx-auto max-w-2xl text-center">
          <MdDoBadge />
          <Hat playful className="mx-auto mt-6 h-32 w-32 sm:h-40 sm:w-40" />
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl" tabIndex={-1} data-scene-heading>
            Find the specialty
            <br className="hidden sm:block" /> that <span className="text-candy">fits you.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-neutral-600 sm:text-lg">
            Tell Mortimer, the Matching Hat, what matters to you. He'll weigh every specialty and announce your match.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => go("scales")} className="btn-primary">
              Get started
            </button>
            <button type="button" onClick={() => go("ceremony")} className="btn-secondary">
              See my match
            </button>
          </div>
        </div>

        {/* Live preview cards */}
        <div aria-hidden="true" className="mx-auto mt-10 grid max-w-4xl gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold">Your priorities</p>
            <div className="mt-3 flex h-2 overflow-hidden rounded-full">
              {CRITERIA.map((k) => (
                <div key={k} className={CRITERION_META[k].color} style={{ width: `${percents[k]}%` }} />
              ))}
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              {CRITERIA.map((k) => `${CRITERION_META[k].short} ${percents[k]}%`).join(" · ")}
            </p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            <p className="text-sm font-semibold">Current top match</p>
            <div className="mt-2 flex items-center gap-3">
              {top && <SpecialtyIcon name={top.name} dataKey={top.dataKey} className="h-10 w-10 rounded-xl" />}
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold tracking-tight">{top ? top.name : "No match yet"}</p>
                <p className="text-xs text-neutral-500">{top ? `${top.result.total.toFixed(1)} out of 100` : "Loosen your must-haves"}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Rod className="h-4 w-4 text-teal-700" /> Real salary data
            </p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-500">{SALARY_SOURCE.name}. You can still edit any figure.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="text-sm font-medium text-neutral-500">
          How it works
        </h2>
        <ol className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => {
            const seen = visited.includes(step.id);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => go(step.id)}
                  className="card group flex h-full w-full flex-col overflow-hidden p-2 text-left transition-transform hover:-translate-y-0.5"
                >
                  <div className={`${step.mesh} flex h-24 items-end justify-between rounded-[1.1rem] p-3`}>
                    <span className={`text-3xl font-semibold tracking-tight ${step.dark ? "text-white" : "text-neutral-900"}`}>
                      0{i + 1}
                    </span>
                    {seen && (
                      <span className="rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-neutral-700">
                        ✓ Done
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <p className="text-sm text-neutral-500">{step.optional ? "Optional" : `Step ${i + 1}`}</p>
                    <p className="text-lg font-semibold tracking-tight">{step.title}</p>
                    <p className="mt-1 text-sm text-neutral-600">{step.blurb}</p>
                    <span className="mt-3 text-sm font-medium text-neutral-900 group-hover:underline">Open →</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="loans-heading">
        <h2 id="loans-heading" className="text-sm font-medium text-neutral-500">
          Reference
        </h2>
        <button
          type="button"
          onClick={() => go("loans")}
          className="card group mt-3 flex w-full flex-col gap-4 p-2 text-left transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-stretch"
        >
          <div className="mesh-mint flex items-end rounded-[1.1rem] p-4 sm:w-56">
            <span className="text-3xl font-semibold tracking-tight">$ → 0</span>
          </div>
          <div className="flex-1 p-3">
            <p className="text-lg font-semibold tracking-tight">Loan calculator &amp; cheat sheet</p>
            <p className="mt-1 text-sm text-neutral-600">
              Enter what you owe and see the age each specialty pays off its loans, hits $1M net worth, and where it stands at retirement (65).
            </p>
            <span className="mt-3 inline-block text-sm font-medium text-neutral-900 group-hover:underline">Open →</span>
          </div>
        </button>
      </section>
    </div>
  );
}
