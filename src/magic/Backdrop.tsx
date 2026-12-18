import { useMemo } from "react";

// Deterministic pseudo-random numbers so the sky is the same on every render.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Night sky, twinkling stars and floating candles. Purely decorative. */
export function Backdrop({ candles = true }: { candles?: boolean }) {
  const { stars, lights } = useMemo(() => {
    const r = rng(42);
    const stars = Array.from({ length: 90 }, () => ({
      left: r() * 100,
      top: r() * 70,
      size: r() < 0.85 ? 1.5 : 2.5,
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,#2c2768_0%,#14123a_40%,#08071a_80%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />
      {stars.map((s, i) => (
        <span
          key={i}
          className="star absolute rounded-full bg-gold-200"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            ["--d" as string]: `${s.d}s`,
            ["--delay" as string]: `${s.delay}s`,
          }}
        />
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
              <div className="h-12 w-3 rounded-sm bg-gradient-to-r from-[#d9cdb0] via-[#fbf5e3] to-[#bfb08f] shadow-[0_0_14px_rgba(255,200,100,0.35)]" />
            </div>
          </div>
        ))}
    </div>
  );
}
