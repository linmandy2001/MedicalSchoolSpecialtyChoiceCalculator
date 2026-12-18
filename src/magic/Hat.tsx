import { useId } from "react";

interface Props {
  speaking?: boolean;
  pondering?: boolean;
  className?: string;
}

/** Mortimer, the Matching Hat: an old, patched, talking wizard's hat. */
export function Hat({ speaking = false, pondering = false, className = "" }: Props) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`hat ${speaking ? "hat-speaking" : ""} ${pondering ? "hat-pondering" : ""} ${className}`}
    >
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9a6c3c" />
          <stop offset="0.55" stopColor="#6b4524" />
          <stop offset="1" stopColor="#3d2612" />
        </linearGradient>
        <linearGradient id={`${id}-brim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a5230" />
          <stop offset="1" stopColor="#2f1d0c" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f1d68a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#f1d68a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="120" rx="98" ry="90" fill={`url(#${id}-glow)`} />
      <ellipse cx="100" cy="174" rx="94" ry="19" fill={`url(#${id}-brim)`} stroke="#22150a" strokeWidth="2.5" />

      {/* Cone, with a drooping tip */}
      <path
        d="M36 170 C50 130 64 94 88 58 C100 38 116 18 140 19 C162 20 174 40 162 54 C152 44 137 44 128 60 C116 84 132 126 166 170 Z"
        fill={`url(#${id}-body)`}
        stroke="#22150a"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Band */}
      <path d="M42 152 C80 163 124 163 160 152 L166 170 C126 181 76 181 36 170 Z" fill="#2f1c0b" />
      <path d="M44 156 C82 166 122 166 158 156" stroke="#c99a2e" strokeWidth="1.5" fill="none" strokeDasharray="3 4" />

      {/* Creases */}
      <path d="M86 72 q12 7 26 1" stroke="#33200e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M78 88 q8 4 14 1" stroke="#33200e" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <path d="M118 120 q10 6 20 0" stroke="#33200e" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />

      {/* Patch */}
      <g transform="rotate(-14 128 84)">
        <rect x="118" y="76" width="20" height="15" rx="2" fill="#7c5a33" stroke="#22150a" strokeWidth="1.5" />
        <path d="M120 78 l3 3 M136 78 l-3 3 M120 89 l3 -3 M136 89 l-3 -3" stroke="#ead9b2" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Brows and eyes */}
      <g className="hat-eyes">
        <path d="M68 106 Q81 95 95 105" stroke="#1a0f05" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M108 103 Q121 92 135 102" stroke="#1a0f05" strokeWidth="6" fill="none" strokeLinecap="round" />
      </g>
      <path d="M64 96 q14 -10 30 -4" stroke="#33200e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M108 92 q14 -9 30 -2" stroke="#33200e" strokeWidth="2.5" fill="none" strokeLinecap="round" />

      {/* Mouth: a deep fold that opens when the hat talks */}
      <path className="hat-mouth" d="M74 133 Q104 124 136 131 Q110 152 74 133 Z" fill="#140a03" stroke="#22150a" strokeWidth="1.5" />
    </svg>
  );
}
