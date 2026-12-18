import { useEffect, useId, useRef, useState } from "react";
import { prefersReducedMotion } from "./useTypewriter";

interface Props {
  speaking?: boolean;
  pondering?: boolean;
  /** Hops for joy and bursts its sparkles (the match reveal). */
  celebrate?: boolean;
  /** No motion at all (small logo use). */
  still?: boolean;
  /** Hop when tapped or hovered. */
  playful?: boolean;
  className?: string;
}

/** Offset of the pointer from an element's center, clamped to a unit circle. */
function usePointerLook(ref: React.RefObject<SVGSVGElement | null>, enabled: boolean) {
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.55);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 300);
        setLook({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, [ref, enabled]);
  return look;
}

/** A four-point sparkle centered on (x, y). */
const Sparkle = ({ x, y, s, color, delay }: { x: number; y: number; s: number; color: string; delay: string }) => (
  <path
    className="hat-sparkle"
    style={{ animationDelay: delay }}
    d={`M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`}
    fill={color}
  />
);

/**
 * Mortimer, the Matching Hat: a flat wizard's hat with a medical emblem
 * (Rod of Asclepius) on its band. His eyes follow your pointer, sparkles twinkle
 * around him, and he hops when tapped or when he announces a match.
 */
export function Hat({ speaking = false, pondering = false, celebrate = false, still = false, playful = false, className = "" }: Props) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const look = usePointerLook(ref, !still);
  const [hop, setHop] = useState(false);

  const doHop = () => {
    if (!still && !prefersReducedMotion()) setHop(true);
  };

  const motion = still ? "" : `hat ${pondering ? "hat-pondering" : ""} ${celebrate ? "hat-celebrate" : ""} ${hop ? "hat-hop" : ""}`;
  const happy = celebrate;

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`${motion} ${speaking ? "hat-speaking" : ""} ${playful ? "cursor-pointer" : ""} ${className}`}
      onPointerEnter={playful ? doHop : undefined}
      onClick={playful ? doHop : undefined}
      onAnimationEnd={(e) => {
        if (e.animationName === "hat-hop") setHop(false);
      }}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="0.55" stopColor="#4338ca" />
          <stop offset="1" stopColor="#312e81" />
        </linearGradient>
        <linearGradient id={`${id}-brim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4338ca" />
          <stop offset="1" stopColor="#272466" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="100" cy="186" rx="70" ry="6" fill="#312e81" opacity="0.1" />

      {/* Brim */}
      <ellipse cx="100" cy="166" rx="88" ry="17" fill={`url(#${id}-brim)`} />

      {/* Cone with a soft, drooping tip */}
      <path
        d="M40 164 C54 126 68 92 90 58 C101 40 116 22 138 22 C157 22 167 38 158 50 C149 42 136 44 129 58 C118 82 132 122 160 164 Z"
        fill={`url(#${id}-body)`}
      />
      {/* Highlight */}
      <path d="M62 140 C72 108 84 82 98 62" stroke="#fff" strokeOpacity="0.2" strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* Band */}
      <path d="M44 146 C80 156 122 156 156 146 L160 164 C124 174 76 174 40 164 Z" fill="#fff" />
      <path d="M44 146 C80 156 122 156 156 146" stroke="#2dd4bf" strokeWidth="2.5" fill="none" />

      {/* Emblem: Rod of Asclepius on a teal badge */}
      <circle cx="100" cy="158" r="13" fill="#0d9488" />
      <g transform="translate(88 146)" stroke="#fff" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3.2v18.3" strokeWidth="1.9" />
        <path d="M10.4 5.2c-2.6.3-2.7 2.7 0 3.1l3.4.6c2.8.5 2.7 3.1 0 3.4l-3.4.5c-2.7.5-2.6 3 0 3.4l2.8.5" strokeWidth="1.6" />
        <path d="M10.4 5.2c.9-.9 2.6-.9 3.2.1-.7.6-2 .8-3.2-.1Z" fill="#fff" strokeWidth="0.6" />
      </g>

      {/* Face: turns a little toward the pointer */}
      <g className="hat-face" style={{ transform: `translate(${look.x * 5}px, ${look.y * 3}px)` }}>
        {happy ? (
          <g>
            <path d="M74 106 Q83 97 92 106" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M108 104 Q117 95 126 104" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g className="hat-eyes">
            <ellipse cx="83" cy="104" rx="8" ry="9" fill="#fff" />
            <ellipse cx="117" cy="102" rx="8" ry="9" fill="#fff" />
            <g className="hat-pupils" style={{ transform: `translate(${look.x * 3.5}px, ${look.y * 3.5}px)` }}>
              <circle cx="83" cy="105" r="4.2" fill="#1e1b4b" />
              <circle cx="117" cy="103" r="4.2" fill="#1e1b4b" />
              <circle cx="84.6" cy="103.2" r="1.4" fill="#fff" />
              <circle cx="118.6" cy="101.2" r="1.4" fill="#fff" />
            </g>
          </g>
        )}
        <path className="hat-mouth" d={happy ? "M82 122 Q100 118 118 121 Q102 140 82 122 Z" : "M86 125 Q100 121 114 124 Q102 135 86 125 Z"} fill="#1e1b4b" />
        <circle cx="71" cy="121" r="5.5" fill="#f472b6" opacity="0.55" />
        <circle cx="129" cy="119" r="5.5" fill="#f472b6" opacity="0.55" />
      </g>

      {!still && (
        <g>
          <Sparkle x={172} y={28} s={9} color="#fbbf24" delay="0s" />
          <Sparkle x={26} y={92} s={7} color="#f472b6" delay="0.8s" />
          <Sparkle x={182} y={112} s={6} color="#38bdf8" delay="1.5s" />
          <Sparkle x={58} y={40} s={5} color="#a78bfa" delay="1.1s" />
        </g>
      )}
    </svg>
  );
}
