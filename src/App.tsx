import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CRITERIA, rankSpecialties, type Weights } from "./scoring";
import { DEFAULT_SPECIALTIES, DEFAULT_WEIGHTS, type Specialty } from "./defaults";
import { DEFAULT_ADVANCED, toConfig, type AdvancedState } from "./advanced";
import { useLocalStorage } from "./useLocalStorage";
import { WeightsScreen } from "./components/WeightsScreen";
import { RatingsScreen } from "./components/RatingsScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { AdvancedPanel } from "./components/AdvancedPanel";

const TABS = [
  { id: "weights", label: "1. Weights" },
  { id: "ratings", label: "2. Ratings" },
  { id: "results", label: "3. Results" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const hasAllCriteria = (v: unknown) => isObj(v) && CRITERIA.every((k) => typeof v[k] === "number");
const isWeights = hasAllCriteria;
const isSpecialties = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObj(s) && typeof s.id === "string" && typeof s.name === "string" && hasAllCriteria(s.ratings));
const isAdvanced = (v: unknown) => isObj(v) && Array.isArray(v.filters) && typeof v.salaryAt === "number";

export default function App() {
  const [weights, setWeights] = useLocalStorage<Weights>("sc.weights.v1", DEFAULT_WEIGHTS, isWeights);
  const [specialties, setSpecialties] = useLocalStorage<Specialty[]>("sc.specialties.v1", DEFAULT_SPECIALTIES, isSpecialties);
  const [advanced, setAdvanced] = useLocalStorage<AdvancedState>("sc.advanced.v1", DEFAULT_ADVANCED, isAdvanced);
  const [tab, setTab] = useState<TabId>("weights");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const config = useMemo(() => toConfig(advanced), [advanced]);
  const ranked = useMemo(() => rankSpecialties(specialties, weights, config), [specialties, weights, config]);

  const onTabKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Specialty Chooser</h1>
        <p className="mt-1 text-slate-600">
          Weigh what matters to you, rate each specialty, and see how they stack up. Everything stays in this browser.
        </p>
      </header>

      <div role="tablist" aria-label="Steps" className="mb-6 flex gap-1 rounded-lg bg-slate-200 p-1" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              tab === t.id ? "bg-white text-indigo-700 shadow" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <main>
        {TABS.map((t) => (
          <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={tab !== t.id} tabIndex={0}>
            {t.id === "weights" && tab === t.id && (
              <WeightsScreen weights={weights} onChange={setWeights} onReset={() => setWeights(DEFAULT_WEIGHTS)} />
            )}
            {t.id === "ratings" && tab === t.id && (
              <RatingsScreen specialties={specialties} onChange={setSpecialties} onReset={() => setSpecialties(DEFAULT_SPECIALTIES)} />
            )}
            {t.id === "results" && tab === t.id && (
              <div className="space-y-6">
                <AdvancedPanel value={advanced} onChange={setAdvanced} />
                <ResultsScreen ranked={ranked} />
              </div>
            )}
          </div>
        ))}
      </main>

      <nav aria-label="Step navigation" className="mt-8 flex justify-between">
        {(() => {
          const i = TABS.findIndex((t) => t.id === tab);
          const prev = TABS[i - 1];
          const next = TABS[i + 1];
          return (
            <>
              {prev ? (
                <button type="button" onClick={() => { setTab(prev.id); window.scrollTo({ top: 0 }); }} className="rounded border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
                  ← {prev.label.replace(/^\d+\. /, "")}
                </button>
              ) : <span />}
              {next && (
                <button type="button" onClick={() => { setTab(next.id); window.scrollTo({ top: 0 }); }} className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
                  Next: {next.label.replace(/^\d+\. /, "")} →
                </button>
              )}
            </>
          );
        })()}
      </nav>
    </div>
  );
}
