import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { YearPoint } from "../finance";
import { formatMoney } from "../loans";

const SERIES = "#5a52e6";
const GRID = "#e9e9e6";
const AXIS_TEXT = "#737373";

interface Props {
  points: YearPoint[];
  trainingYears: number;
  payoffAge: number | null;
  millionAge: number | null;
  specialty: string;
}

/** Round step for about `count` ticks between lo and hi. */
function niceTicks(lo: number, hi: number, count = 5): number[] {
  const raw = (hi - lo) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + step * 0.001; v += step) ticks.push(Math.round(v));
  if (ticks[ticks.length - 1] < hi) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/** Net worth at a fractional age, interpolated between yearly points. */
function valueAt(points: YearPoint[], age: number): number {
  const k = points.findIndex((p) => p.age >= age);
  if (k <= 0) return points[Math.max(k, 0)].netWorth;
  const a = points[k - 1], b = points[k];
  return a.netWorth + ((age - a.age) / (b.age - a.age)) * (b.netWorth - a.netWorth);
}

/** Net worth by age: one line, residency shaded, payoff and $1M markers, hover and keyboard readout. */
export function NetWorthChart({ points, trainingYears, payoffAge, millionAge, specialty }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null); // index into points
  const descId = useId();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const height = width < 500 ? 260 : 320;
  const m = { top: 20, right: 16, bottom: 34, left: width < 500 ? 48 : 58 };
  const iw = width - m.left - m.right;
  const ih = height - m.top - m.bottom;

  const geo = useMemo(() => {
    const ages = points.map((p) => p.age);
    const x0 = ages[0], x1 = ages[ages.length - 1];
    const vals = points.map((p) => p.netWorth);
    const lo = Math.min(0, ...vals);
    const all = niceTicks(lo, Math.max(0, ...vals), width < 500 ? 4 : 5);
    const y1 = all[all.length - 1];
    // Keep the debt dip visible: the floor sits just below the deepest debt, not a whole tick step down.
    const y0 = lo < 0 ? Math.max(all[0], lo - (y1 - lo) * 0.06) : 0;
    const ticks = all.filter((t) => t >= y0);
    const x = (a: number) => m.left + ((a - x0) / (x1 - x0 || 1)) * iw;
    const y = (v: number) => m.top + (1 - (v - y0) / (y1 - y0 || 1)) * ih;
    // Label the deepest debt when no negative tick does, if there's room under the $0 label.
    if (lo < 0 && ticks[0] >= 0 && y(lo) - y(0) >= 14) ticks.unshift(Math.round(lo / 1000) * 1000);
    const xStep = width < 500 ? 10 : 5;
    const xTicks = ages.filter((a) => a % xStep === 0);
    const d = points.map((p, i) => `${i ? "L" : "M"}${x(p.age).toFixed(1)},${y(p.netWorth).toFixed(1)}`).join("");
    return { x0, x1, x, y, ticks, xTicks, d };
  }, [points, width, iw, ih, m.left, m.top]);

  const { x, y } = geo;
  const residencyEnd = Math.min(geo.x0 + trainingYears, geo.x1);

  const pick = (clientX: number) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const px = clientX - rect.left;
    const age = geo.x0 + ((px - m.left) / iw) * (geo.x1 - geo.x0);
    setActive(Math.min(points.length - 1, Math.max(0, Math.round(age - geo.x0))));
  };

  const onKey = (e: KeyboardEvent) => {
    const last = points.length - 1;
    const cur = active ?? 0;
    const next = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(Math.min(last, Math.max(0, next)));
  };

  const pt = active !== null ? points[active] : null;
  const tipLeft = pt ? Math.min(Math.max(x(pt.age) - 90, 0), width - 180) : 0;
  const tipAbove = pt ? y(pt.netWorth) > m.top + 90 : true;

  const payoffY = payoffAge !== null ? y(valueAt(points, payoffAge)) : 0;
  const millionVisible = millionAge !== null && millionAge <= geo.x1;

  return (
    <div>
      <div
        ref={wrapRef}
        className="relative touch-pan-y rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        tabIndex={0}
        role="group"
        aria-label={`Net worth by age for ${specialty}. Use left and right arrow keys to read each year.`}
        aria-describedby={descId}
        onKeyDown={onKey}
        onFocus={() => setActive((a) => a ?? 0)}
        onBlur={() => setActive(null)}
        onPointerMove={(e: PointerEvent) => pick(e.clientX)}
        onPointerDown={(e: PointerEvent) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
      >
        <svg width={width} height={height} className="block" aria-hidden="true">
          {/* Residency band */}
          {trainingYears > 0 && (
            <g>
              <rect x={x(geo.x0)} y={m.top} width={x(residencyEnd) - x(geo.x0)} height={ih} fill="#f3f3f0" />
              <text x={x(geo.x0) + 6} y={m.top + 14} fontSize={11} fill={AXIS_TEXT}>
                Residency
              </text>
            </g>
          )}

          {/* Grid and y labels */}
          {geo.ticks.map((t) => (
            <g key={t}>
              <line x1={m.left} x2={m.left + iw} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#a3a3a3" : GRID} strokeWidth={1} />
              <text x={m.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill={AXIS_TEXT} className="tabular-nums">
                {formatMoney(t)}
              </text>
            </g>
          ))}
          {geo.xTicks.map((a) => (
            <text key={a} x={x(a)} y={m.top + ih + 20} textAnchor="middle" fontSize={11} fill={AXIS_TEXT} className="tabular-nums">
              {a}
            </text>
          ))}

          {/* Series */}
          <path d={geo.d} fill="none" stroke={SERIES} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* Milestones */}
          {payoffAge !== null && payoffAge <= geo.x1 && (
            <g>
              <circle cx={x(payoffAge)} cy={payoffY} r={5} fill={SERIES} stroke="#fff" strokeWidth={2} />
              <text x={x(payoffAge) + 10} y={payoffY + 18} fontSize={12} fontWeight={600} fill="#262626">
                Loans paid off · {Math.round(payoffAge)}
              </text>
            </g>
          )}
          {millionVisible && (
            <g>
              <circle cx={x(millionAge!)} cy={y(1_000_000)} r={5} fill={SERIES} stroke="#fff" strokeWidth={2} />
              <text x={x(millionAge!) - 10} y={y(1_000_000) - 10} textAnchor="end" fontSize={12} fontWeight={600} fill="#262626">
                $1M · {Math.round(millionAge!)}
              </text>
            </g>
          )}

          {/* Crosshair */}
          {pt && (
            <g>
              <line x1={x(pt.age)} x2={x(pt.age)} y1={m.top} y2={m.top + ih} stroke="#a3a3a3" strokeWidth={1} />
              <circle cx={x(pt.age)} cy={y(pt.netWorth)} r={5} fill={SERIES} stroke="#fff" strokeWidth={2} />
            </g>
          )}
        </svg>

        {pt && (
          <div
            className="pointer-events-none absolute z-10 w-[180px] rounded-xl bg-white px-3 py-2 text-sm shadow-lg ring-1 ring-black/10"
            style={{ left: tipLeft, top: tipAbove ? y(pt.netWorth) - 92 : y(pt.netWorth) + 14 }}
          >
            <p className="flex items-center gap-2 text-base font-semibold tabular-nums">
              <span aria-hidden="true" className="h-0.5 w-3 rounded-full" style={{ background: SERIES }} />
              {formatMoney(pt.netWorth)}
            </p>
            <p className="text-neutral-500">
              Net worth at {pt.age} · {pt.phase === "residency" ? "residency" : "attending"}
            </p>
            <p className="mt-1 text-xs text-neutral-500 tabular-nums">
              Loans {formatMoney(pt.loanBalance)} · Invested {formatMoney(pt.investments)}
            </p>
          </div>
        )}
      </div>
      <p id={descId} className="sr-only" aria-live="polite">
        {pt
          ? `Age ${pt.age}: net worth ${formatMoney(pt.netWorth)}, loans ${formatMoney(pt.loanBalance)}, invested ${formatMoney(pt.investments)}.`
          : `Starts at ${formatMoney(points[0].netWorth)} at age ${points[0].age}.`}
      </p>
      <p className="mt-1 text-right text-xs text-neutral-500">Age</p>
    </div>
  );
}
