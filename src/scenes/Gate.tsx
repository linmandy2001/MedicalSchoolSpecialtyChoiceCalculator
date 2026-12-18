import { useState } from "react";
import { Hat } from "../magic/Hat";
import { prefersReducedMotion } from "../magic/useTypewriter";

/** Opening scene: the castle doors. Pushing them open leads to the Great Hall. */
export function Gate({ onEnter }: { onEnter: () => void }) {
  const [opening, setOpening] = useState(false);

  const enter = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(onEnter, prefersReducedMotion() ? 0 : 1150);
  };

  const studs = Array.from({ length: 12 });

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-6 sm:py-10 text-center">
      <p className="font-display text-xs uppercase tracking-[0.4em] text-gold-400/80 sm:text-sm">St. Galen's Academy of Medicine &amp; Mysteries</p>
      <h1 className="font-fancy gold-text mt-3 text-[2.1rem] leading-tight drop-shadow sm:text-6xl">The Matching Hat</h1>
      <p className="mt-3 max-w-md text-base sm:text-lg text-parchment-200/90">
        A specialty chooser for medical students. Step inside, tell the old hat what you value, and let it name your calling.
      </p>

      <div className={`relative mt-6 sm:mt-10 ${opening ? "gate-open" : ""}`}>
        {/* Stone arch */}
        <div className="relative rounded-t-[999px] bg-gradient-to-b from-[#4a4560] to-[#25223a] p-3 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8)] sm:p-4">
          <div className="relative h-52 w-44 overflow-hidden rounded-t-[999px] bg-black sm:h-96 sm:w-80">
            {/* Light beyond the doors */}
            <div className="gate-glow absolute inset-0 flex items-end justify-center bg-[radial-gradient(ellipse_at_50%_80%,#ffe7a3_0%,#e4a945_35%,#3a1f05_80%)]">
              <Hat className="mb-4 h-24 w-24 sm:mb-6 sm:h-40 sm:w-40" />
            </div>
            {/* Doors */}
            {(["door-left left-0", "door-right right-0"] as const).map((cls) => (
              <div
                key={cls}
                className={`${cls} absolute top-0 h-full w-1/2 border-x border-black/60 bg-[repeating-linear-gradient(90deg,#5b3a1d_0px,#6d4725_22px,#4f3118_24px,#5b3a1d_46px)]`}
              >
                <div className="absolute inset-x-0 top-1/4 h-3 bg-gradient-to-b from-[#3b3b42] to-[#1d1d22]" />
                <div className="absolute inset-x-0 bottom-1/4 h-3 bg-gradient-to-b from-[#3b3b42] to-[#1d1d22]" />
                <div className="absolute inset-0 grid grid-cols-2 place-items-center p-4 opacity-60">
                  {studs.map((_, i) => (
                    <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#141418]" />
                  ))}
                </div>
                <span
                  className={`absolute top-1/2 h-8 w-8 -translate-y-1/2 rounded-full border-4 border-[#c99a2e] ${
                    cls.startsWith("door-left") ? "right-2" : "left-2"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto h-3 w-[110%] -translate-x-[4.5%] rounded bg-[#2a2740]" />
      </div>

      <button type="button" onClick={enter} className="btn-gold mt-6 rounded-full sm:mt-10 px-8 py-3 text-lg" autoFocus>
        Push open the doors
      </button>
      <p className="mt-4 text-sm text-parchment-200/60">Everything you enter stays in this browser.</p>
    </div>
  );
}
