import { HatSays } from "../magic/HatSays";
import type { SceneId } from "./scenes";
import { ROOMS } from "./scenes";

interface Props {
  visited: SceneId[];
  go: (s: SceneId) => void;
}

/** The Great Hall: three doors, one per step. */
export function Hall({ visited, go }: Props) {
  const allSeen = ROOMS.slice(0, 2).every((r) => visited.includes(r.id));
  const line = allSeen
    ? "You have weighed your heart and studied the ledger. The Ceremony awaits whenever you are ready."
    : "Ah, a new healer! I am Mortimer, the Matching Hat. Four doors stand between you and your calling. Begin with the Chamber of Scales, and tell me what you truly value.";

  return (
    <div className="space-y-10">
      <header className="text-center">
        <p className="font-display text-xs uppercase tracking-[0.4em] text-gold-600">You have entered</p>
        <h1 className="font-fancy gold-text mt-2 text-3xl sm:text-5xl" tabIndex={-1} data-scene-heading>
          The Great Hall
        </h1>
      </header>

      <div className="mx-auto max-w-2xl">
        <HatSays text={line} />
      </div>

      <nav aria-label="Rooms">
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ROOMS.map((room, i) => {
            const seen = visited.includes(room.id);
            return (
              <li key={room.id}>
                <button
                  type="button"
                  onClick={() => go(room.id)}
                  className="arch-door group relative flex h-full w-full flex-col items-center rounded-t-[999px] border-2 border-gold-600/70 bg-gradient-to-b from-[#3a2a1a] via-[#2a1c10] to-[#1a1109] px-5 pb-6 pt-14 text-center shadow-[0_20px_40px_-16px_rgba(60,35,10,0.6)]"
                >
                  <span className="absolute left-1/2 top-3 -translate-x-1/2 text-3xl text-gold-300 drop-shadow" aria-hidden="true">
                    {room.glyph}
                  </span>
                  <span className="font-display text-sm tracking-[0.3em] text-gold-400/80">Door {["I", "II", "III", "IV"][i]}</span>
                  <span className="font-display mt-1 text-xl font-bold text-gold-200">{room.title}</span>
                  <span className="mt-2 text-parchment-200/85">{room.blurb}</span>
                  <span className="mt-4 rounded-full border border-gold-500/40 px-3 py-0.5 text-sm text-gold-300 group-hover:bg-gold-400/10">
                    {room.task}
                  </span>
                  {seen && (
                    <span
                      className="absolute -right-2 -top-1 grid h-11 w-11 place-items-center rounded-full bg-wax text-xs font-bold text-parchment-100 shadow-[0_2px_6px_rgba(0,0,0,0.6)] ring-2 ring-[#5e0f1a]"
                      title="Visited"
                    >
                      ✓<span className="sr-only"> visited</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
