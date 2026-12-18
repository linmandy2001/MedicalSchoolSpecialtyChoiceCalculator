import { useMemo } from "react";

// Deterministic pseudo-random numbers so the sky is the same on every render.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const CLOUDS = [
  { left: "-10%", top: "6%", w: "45%", h: "18%", o: 0.7, d: 45 },
  { left: "60%", top: "2%", w: "50%", h: "16%", o: 0.6, d: 55 },
  { left: "20%", top: "55%", w: "40%", h: "14%", o: 0.45, d: 50 },
  { left: "70%", top: "70%", w: "45%", h: "18%", o: 0.5, d: 60 },
];

/** White sky, twinkling stars and floating candles. Purely decorative. */
export function Backdrop({ candles = true }: { candles?: boolean }) {
  const { stars, lights } = useMemo(() => {
    const r = rng(42);
    const stars = Array.from({ length: 40 }, () => ({
      left: r() * 100,
      top: r() * 90,
      size: r() < 0.8 ? 8 : 12,
      d: 2 + r() * 4,
      delay: r() * 4,
    }));
    // Candles hug the left and right edges so they never sit behind text.
    const lights = Array.from({ length: 10 }, (_, i) => {
      const leftSide = i % 2 === 0;
      return {
        left: leftSide ? 1 + r() * 7 : 91 + r() * 6,
        top: 8 + (Math.floor(i / 2) * 78) / 4 + r() * 6,
        scale: 0.6 + r() * 0.45,
        d: 5 + r() * 4,
        delay: r() * 3,
        hideOnMobile: i > 3,
      };
    });
    return { stars, lights };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-white via-[#fdfbf6] to-[#f5ecda]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-5%,rgba(246,215,140,0.45)_0%,rgba(246,215,140,0.12)_35%,transparent_65%)]" />
      {CLOUDS.map((c, i) => (
        <div
          key={i}
          className="cloud absolute rounded-full bg-[#e9e4f2] blur-3xl"
          style={{ left: c.left, top: c.top, width: c.w, height: c.h, opacity: c.o, ["--d" as string]: `${c.d}s` }}
        />
      ))}
      {stars.map((s, i) => (
        <span
          key={i}
          className="star absolute leading-none text-gold-500"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: s.size,
            ["--d" as string]: `${s.d}s`,
            ["--delay" as string]: `${s.delay}s`,
          }}
        >
          ✦
        </span>
      ))}
      {candles &&
        lights.map((c, i) => (
          <div
            key={i}
            className={`candle absolute ${c.hideOnMobile ? "hidden lg:block" : "opacity-60 lg:opacity-100"}`}
            style={{ left: `${c.left}%`, top: `${c.top}%`, ["--d" as string]: `${c.d}s`, ["--delay" as string]: `${c.delay}s` }}
          >
            <div style={{ transform: `scale(${c.scale})` }} className="flex flex-col items-center opacity-80">
              <div className="flame h-6 w-3.5" />
              <div className="h-1 w-px bg-black/70" />
              <div className="h-12 w-3 rounded-sm bg-gradient-to-r from-[#e3d2a8] via-[#fff9ea] to-[#cbb88e] shadow-[0_0_10px_rgba(220,170,80,0.35)] ring-1 ring-[#cdb98c]/50" />
            </div>
          </div>
        ))}
    </div>
  );
}
