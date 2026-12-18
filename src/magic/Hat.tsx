import { useId } from "react";

interface Props {
  speaking?: boolean;
  pondering?: boolean;
  still?: boolean;
  className?: string;
}

/**
 * Mortimer, the Matching Hat: a clean, flat wizard's hat with a medical
 * emblem (Rod of Asclepius) on its band.
 */
export function Hat({ speaking = false, pondering = false, still = false, className = "" }: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`${still ? "" : "hat"} ${speaking ? "hat-speaking" : ""} ${pondering ? "hat-pondering" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#4a4f8f" />
          <stop offset="1" stopColor="#1f2247" />
        </linearGradient>
        <linearGradient id={`${id}-brim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2d3163" />
          <stop offset="1" stopColor="#171a38" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="100" cy="186" rx="70" ry="6" fill="#000" opacity="0.08" />

      {/* Brim */}
      <ellipse cx="100" cy="166" rx="88" ry="17" fill={`url(#${id}-brim)`} />

      {/* Cone with a soft, drooping tip */}
      <path
        d="M40 164 C54 126 68 92 90 58 C101 40 116 22 138 22 C157 22 167 38 158 50 C149 42 136 44 129 58 C118 82 132 122 160 164 Z"
        fill={`url(#${id}-body)`}
      />
      {/* Highlight */}
      <path d="M62 140 C72 108 84 82 98 62" stroke="#fff" strokeOpacity="0.12" strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* Band */}
      <path d="M44 146 C80 156 122 156 156 146 L160 164 C124 174 76 174 40 164 Z" fill="#fff" />
      <path d="M44 146 C80 156 122 156 156 146" stroke="#14b8a6" strokeWidth="2" fill="none" />

      {/* Emblem: Rod of Asclepius on a teal badge */}
      <circle cx="100" cy="158" r="13" fill="#0f766e" />
      <g transform="translate(88 146)" stroke="#fff" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3.2v18.3" strokeWidth="1.9" />
        <path d="M10.4 5.2c-2.6.3-2.7 2.7 0 3.1l3.4.6c2.8.5 2.7 3.1 0 3.4l-3.4.5c-2.7.5-2.6 3 0 3.4l2.8.5" strokeWidth="1.6" />
        <path d="M10.4 5.2c.9-.9 2.6-.9 3.2.1-.7.6-2 .8-3.2-.1Z" fill="#fff" strokeWidth="0.6" />
      </g>

      {/* Face */}
      <g className="hat-eyes">
        <path d="M74 106 Q83 99 92 106" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M108 104 Q117 97 126 104" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      </g>
      <path className="hat-mouth" d="M84 124 Q100 120 116 123 Q102 136 84 124 Z" fill="#0d0f24" />
      <circle cx="72" cy="120" r="5" fill="#f9a8d4" opacity="0.45" />
      <circle cx="128" cy="118" r="5" fill="#f9a8d4" opacity="0.45" />
    </svg>
  );
}
