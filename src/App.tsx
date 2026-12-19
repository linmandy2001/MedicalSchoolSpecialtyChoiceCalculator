import { useCallback, useEffect, useMemo, useState } from "react";
import { CRITERIA, rankSpecialties, type Weights } from "./scoring";
import { DEFAULT_SPECIALTIES, DEFAULT_WEIGHTS, withData, type Specialty } from "./defaults";
import { DEFAULT_ADVANCED, toConfig, type AdvancedState } from "./advanced";
import { useLocalStorage } from "./useLocalStorage";
import { Hat } from "./magic/Hat";
import { MdDoBadge, Rod } from "./magic/Rod";
import { Home } from "./scenes/Home";
import { Scales } from "./scenes/Scales";
import { Ledger } from "./scenes/Ledger";
import { GrimoireRoom } from "./scenes/GrimoireRoom";
import { Ceremony } from "./scenes/Ceremony";
import { Loans } from "./scenes/Loans";
import { DEFAULT_LOAN_SETTINGS, isLoanSettings, type LoanSettings } from "./loans";
import { SCENE_IDS, STEPS, type SceneId } from "./scenes/scenes";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const hasAllCriteria = (v: unknown) => isObj(v) && CRITERIA.every((k) => typeof v[k] === "number");
const isSpecialties = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObj(s) && typeof s.id === "string" && typeof s.name === "string" && hasAllCriteria(s.ratings));
const isAdvanced = (v: unknown) => isObj(v) && Array.isArray(v.filters) && typeof v.salaryAt === "number";
const isStringList = (v: unknown) => Array.isArray(v) && v.every((s) => typeof s === "string");

const readHash = (): SceneId => {
  const h = window.location.hash.replace("#", "") as SceneId;
  return SCENE_IDS.includes(h) ? h : "home";
};

/** Scene state backed by the URL hash, so the browser back button works. */
function useScene() {
  const [scene, setScene] = useState<SceneId>(readHash);
  useEffect(() => {
    const onHash = () => setScene(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = useCallback((s: SceneId) => {
    window.location.hash = s === "home" ? "" : s;
    setScene(s);
  }, []);
  return [scene, go] as const;
}

export default function App() {
  const [weights, setWeights] = useLocalStorage<Weights>("sc.weights.v1", DEFAULT_WEIGHTS, hasAllCriteria);
  const [storedSpecialties, setSpecialties] = useLocalStorage<Specialty[]>("sc.specialties.v1", DEFAULT_SPECIALTIES, isSpecialties);
  // Salary comes from real-world data unless the student chose their own number.
  const specialties = useMemo(() => withData(storedSpecialties), [storedSpecialties]);
  const [advanced, setAdvanced] = useLocalStorage<AdvancedState>("sc.advanced.v1", DEFAULT_ADVANCED, isAdvanced);
  const [loanSettings, setLoanSettings] = useLocalStorage<LoanSettings>("sc.loans.v1", DEFAULT_LOAN_SETTINGS, isLoanSettings);
  const [visitedRaw, setVisited] = useLocalStorage<string[]>("sc.visited.v1", [], isStringList);
  const visited = visitedRaw.filter((s): s is SceneId => SCENE_IDS.includes(s as SceneId));
  const [scene, go] = useScene();

  const config = useMemo(() => toConfig(advanced), [advanced]);
  const ranked = useMemo(() => rankSpecialties(specialties, weights, config), [specialties, weights, config]);
  const top = ranked.find((r) => !r.result.excluded);

  // Remember visited steps, scroll to top, and move focus to the new page's heading.
  useEffect(() => {
    if (scene !== "home" && scene !== "loans") setVisited((v) => (v.includes(scene) ? v : [...v, scene]));
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-scene-heading]")?.focus({ preventScroll: true }));
  }, [scene, setVisited]);

  const stepIndex = STEPS.findIndex((s) => s.id === scene);
  const prev = stepIndex > 0 ? STEPS[stepIndex - 1] : undefined;
  const next = stepIndex >= 0 ? STEPS[stepIndex + 1] : undefined;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-page/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button type="button" onClick={() => go("home")} className="flex items-center gap-2 rounded-full pr-2" aria-label="The Matching Hat, home">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5">
              <Hat still className="h-7 w-7" />
            </span>
            <span className="font-semibold tracking-tight">The Matching Hat</span>
          </button>

          <nav aria-label="Steps" className="hidden md:block">
            <ol className="flex items-center gap-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-black/5">
              {STEPS.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    aria-current={scene === s.id ? "page" : undefined}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      scene === s.id ? "bg-neutral-900 text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                    }`}
                  >
                    <span className={`tabular-nums ${scene === s.id ? "text-white/60" : "text-neutral-400"}`}>{i + 1}</span>
                    {s.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go("loans")}
              aria-current={scene === "loans" ? "page" : undefined}
              className={`${scene === "home" ? "hidden sm:inline-flex" : "inline-flex"} items-center rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${
                scene === "loans" ? "bg-neutral-900 text-white ring-neutral-900" : "bg-white text-neutral-700 ring-black/10 hover:text-neutral-900"
              }`}
            >
              Loan calculator
            </button>
            {scene === "home" ? (
              <button type="button" onClick={() => go("scales")} className="btn-primary">
                Get started
              </button>
            ) : (
              <span className="hidden xl:block">
                <MdDoBadge />
              </span>
            )}
          </div>
        </div>

        {/* Compact step bar on phones */}
        <nav aria-label="Steps" className="border-t border-black/5 md:hidden">
          <ol className="mx-auto grid max-w-6xl grid-cols-4 gap-1 px-2 py-2">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  aria-current={scene === s.id ? "page" : undefined}
                  className={`w-full whitespace-nowrap rounded-full px-1 py-1.5 text-[0.8rem] font-medium ${
                    scene === s.id ? "bg-neutral-900 text-white" : "text-neutral-600"
                  }`}
                >
                  <span className="sr-only">Step {i + 1}: </span>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <main key={scene} className="scene-in mx-auto max-w-6xl px-4 pb-16 pt-6">
        {scene === "home" && <Home visited={visited} go={go} weights={weights} top={top} />}
        {scene === "scales" && <Scales weights={weights} onChange={setWeights} onReset={() => setWeights(DEFAULT_WEIGHTS)} />}
        {scene === "ledger" && <Ledger specialties={specialties} onChange={setSpecialties} onReset={() => setSpecialties(DEFAULT_SPECIALTIES)} />}
        {scene === "grimoire" && <GrimoireRoom value={advanced} onChange={setAdvanced} />}
        {scene === "ceremony" && (
          <Ceremony
            ranked={ranked}
            weights={weights}
            advanced={advanced}
            onEditRules={() => go("grimoire")}
            onLoans={(key) => {
              setLoanSettings((s) => ({ ...s, selected: key }));
              go("loans");
            }}
          />
        )}
        {scene === "loans" && <Loans value={loanSettings} onChange={setLoanSettings} suggested={top?.dataKey} />}

        {stepIndex >= 0 && (
          <nav aria-label="Previous and next step" className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => go(prev ? prev.id : "home")} className="btn-secondary">
              ← {prev ? prev.title : "Home"}
            </button>
            {next ? (
              <button type="button" onClick={() => go(next.id)} className="btn-primary">
                Next: {next.title}
                {next.optional && " (optional)"} →
              </button>
            ) : (
              <button type="button" onClick={() => go("home")} className="btn-secondary">
                Back to home
              </button>
            )}
          </nav>
        )}
      </main>

      <footer className="border-t border-black/5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-neutral-500">
          <p className="flex max-w-xl items-start gap-2">
            <Rod className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              Developed by Mandy Lin, a Software Engineer and Businesswoman, who knows absolutely nothing about Medical School or Medical Careers. Development of specialty choice formula advised and created by her peers in the medical field.
            </span>
          </p>
          <span>A decision aid, not career advice. Your data stays in this browser.</span>
        </div>
      </footer>
    </div>
  );
}
