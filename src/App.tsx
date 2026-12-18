import { useCallback, useEffect, useMemo, useState } from "react";
import { CRITERIA, rankSpecialties, type Weights } from "./scoring";
import { DEFAULT_SPECIALTIES, DEFAULT_WEIGHTS, withData, type Specialty } from "./defaults";
import { DEFAULT_ADVANCED, toConfig, type AdvancedState } from "./advanced";
import { useLocalStorage } from "./useLocalStorage";
import { Backdrop } from "./magic/Backdrop";
import { Hat } from "./magic/Hat";
import { Gate } from "./scenes/Gate";
import { Hall } from "./scenes/Hall";
import { Scales } from "./scenes/Scales";
import { Ledger } from "./scenes/Ledger";
import { Ceremony } from "./scenes/Ceremony";
import { GrimoireRoom } from "./scenes/GrimoireRoom";
import { ROOMS, SCENE_IDS, type SceneId } from "./scenes/scenes";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const hasAllCriteria = (v: unknown) => isObj(v) && CRITERIA.every((k) => typeof v[k] === "number");
const isSpecialties = (v: unknown) =>
  Array.isArray(v) && v.every((s) => isObj(s) && typeof s.id === "string" && typeof s.name === "string" && hasAllCriteria(s.ratings));
const isAdvanced = (v: unknown) => isObj(v) && Array.isArray(v.filters) && typeof v.salaryAt === "number";
const isSceneList = (v: unknown) => Array.isArray(v) && v.every((s) => SCENE_IDS.includes(s as SceneId));

const readHash = (): SceneId => {
  const h = window.location.hash.replace("#", "") as SceneId;
  return SCENE_IDS.includes(h) ? h : "gate";
};

/** Scene state backed by the URL hash, so the browser back button walks the castle. */
function useScene() {
  const [scene, setScene] = useState<SceneId>(readHash);
  useEffect(() => {
    const onHash = () => setScene(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const go = useCallback((s: SceneId) => {
    window.location.hash = s === "gate" ? "" : s;
    setScene(s);
  }, []);
  return [scene, go] as const;
}

export default function App() {
  const [weights, setWeights] = useLocalStorage<Weights>("sc.weights.v1", DEFAULT_WEIGHTS, hasAllCriteria);
  const [storedSpecialties, setSpecialties] = useLocalStorage<Specialty[]>("sc.specialties.v1", DEFAULT_SPECIALTIES, isSpecialties);
  // Salary always comes from real-world data where we have it.
  const specialties = useMemo(() => withData(storedSpecialties), [storedSpecialties]);
  const [advanced, setAdvanced] = useLocalStorage<AdvancedState>("sc.advanced.v1", DEFAULT_ADVANCED, isAdvanced);
  const [visited, setVisited] = useLocalStorage<SceneId[]>("sc.visited.v1", [], isSceneList);
  const [scene, go] = useScene();

  const config = useMemo(() => toConfig(advanced), [advanced]);
  const ranked = useMemo(() => rankSpecialties(specialties, weights, config), [specialties, weights, config]);

  // Remember visited rooms, scroll to top, and move focus to the new scene's heading.
  useEffect(() => {
    if (scene !== "gate" && scene !== "hall") setVisited((v) => (v.includes(scene) ? v : [...v, scene]));
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-scene-heading]")?.focus({ preventScroll: true }));
  }, [scene, setVisited]);

  if (scene === "gate") {
    return (
      <>
        <Backdrop candles={false} />
        <main className="scene-in">
          <Gate onEnter={() => go("hall")} />
        </main>
      </>
    );
  }

  const roomIndex = ROOMS.findIndex((r) => r.id === scene);
  const prev = roomIndex > 0 ? ROOMS[roomIndex - 1] : undefined;
  const next = roomIndex >= 0 ? ROOMS[roomIndex + 1] : undefined;

  return (
    <>
      <Backdrop />
      <div className="mx-auto min-h-dvh max-w-5xl px-4 pb-16">
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 sm:py-4">
          <button type="button" onClick={() => go("gate")} className="flex items-center gap-2" aria-label="The Matching Hat: back to the castle gate">
            <Hat className="h-9 w-9 [animation:none] sm:h-10 sm:w-10" />
            <span className="font-fancy gold-text text-lg">The Matching Hat</span>
          </button>
          <nav aria-label="Castle map">
            <ol className="flex flex-wrap items-center gap-0.5 text-xs sm:gap-1 sm:text-sm">
              {[{ id: "hall" as SceneId, short: "Hall" }, ...ROOMS.map((r) => ({ id: r.id as SceneId, short: r.short }))].map(
                (s, i) => (
                  <li key={s.id} className="flex items-center gap-1">
                    {i > 0 && <span aria-hidden="true" className="hidden text-gold-600 sm:inline">·</span>}
                    <button
                      type="button"
                      onClick={() => go(s.id)}
                      aria-current={scene === s.id ? "page" : undefined}
                      className={`font-display rounded-full px-1.5 py-1 tracking-wide sm:px-2.5 transition-colors ${
                        scene === s.id ? "bg-gold-400/30 text-ink-900" : "text-ink-500 hover:text-ink-900"
                      }`}
                    >
                      {s.short}
                    </button>
                  </li>
                )
              )}
            </ol>
          </nav>
        </header>

        <main key={scene} className="scene-in pt-4">
          {scene === "hall" && <Hall visited={visited} go={go} />}
          {scene === "scales" && <Scales weights={weights} onChange={setWeights} onReset={() => setWeights(DEFAULT_WEIGHTS)} />}
          {scene === "ledger" && <Ledger specialties={specialties} onChange={setSpecialties} onReset={() => setSpecialties(DEFAULT_SPECIALTIES)} />}
          {scene === "grimoire" && <GrimoireRoom value={advanced} onChange={setAdvanced} />}
          {scene === "ceremony" && <Ceremony ranked={ranked} weights={weights} advanced={advanced} onEditRules={() => go("grimoire")} />}
        </main>

        {roomIndex >= 0 && (
          <nav aria-label="Journey" className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => go(prev ? prev.id : "hall")} className="btn-ghost rounded-full px-5 py-2">
              ← {prev ? prev.title : "The Great Hall"}
            </button>
            {next ? (
              <button type="button" onClick={() => go(next.id)} className="btn-gold rounded-full px-6 py-2.5">
                Onward: {next.title} →
              </button>
            ) : (
              <button type="button" onClick={() => go("hall")} className="btn-ghost rounded-full px-5 py-2">
                Return to the Great Hall
              </button>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
