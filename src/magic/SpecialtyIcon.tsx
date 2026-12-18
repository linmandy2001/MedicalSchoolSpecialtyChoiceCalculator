import {
  Accessibility,
  Ambulance,
  Baby,
  Bean,
  Bone,
  Brain,
  BrainCircuit,
  Ear,
  Eye,
  Fingerprint,
  HeartPulse,
  MessageCircleHeart,
  Microscope,
  Radiation,
  Scissors,
  Sparkles,
  Stethoscope,
  Syringe,
  ToyBrick,
  Users,
} from "lucide-react";
import type { ComponentType } from "react";

type IconComponent = ComponentType<{ className?: string; strokeWidth?: number }>;

/** Chest X-ray film (drawn to match Lucide's 24px stroke style). */
const ChestXray: IconComponent = ({ className, strokeWidth = 2 }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M12 6v12" />
    <path d="M12 8.5c-2-1.1-4-.6-5 .9M12 8.5c2-1.1 4-.6 5 .9" />
    <path d="M12 12c-2-1.1-4-.6-5 .9M12 12c2-1.1 4-.6 5 .9" />
    <path d="M12 15.5c-1.6-.9-3.2-.5-4 .7M12 15.5c1.6-.9 3.2-.5 4 .7" />
  </svg>
);

interface Art {
  Icon: IconComponent;
  /** Two gradient stops for the badge; the icon on it is white. */
  from: string;
  to: string;
}

/** Icon and colors for each default specialty (keys match defaults.ts / salary.ts). */
const ART: Record<string, Art> = {
  Anesthesiology: { Icon: Syringe, from: "#38bdf8", to: "#6366f1" },
  "Cardiology (via Internal Medicine)": { Icon: HeartPulse, from: "#fb7185", to: "#e11d48" },
  Dermatology: { Icon: Fingerprint, from: "#fdba74", to: "#f472b6" },
  "Diagnostic Radiology": { Icon: ChestXray, from: "#818cf8", to: "#4f46e5" },
  "Emergency Medicine": { Icon: Ambulance, from: "#fb923c", to: "#ef4444" },
  "Family Medicine": { Icon: Users, from: "#4ade80", to: "#0d9488" },
  "General Surgery": { Icon: Scissors, from: "#2dd4bf", to: "#0284c7" },
  "Internal Medicine": { Icon: Stethoscope, from: "#60a5fa", to: "#2563eb" },
  Neurology: { Icon: BrainCircuit, from: "#c084fc", to: "#7c3aed" },
  Neurosurgery: { Icon: Brain, from: "#f472b6", to: "#9333ea" },
  "Obstetrics and Gynecology": { Icon: Baby, from: "#f9a8d4", to: "#db2777" },
  Ophthalmology: { Icon: Eye, from: "#22d3ee", to: "#0891b2" },
  "Orthopaedic Surgery": { Icon: Bone, from: "#fcd34d", to: "#f97316" },
  "Otolaryngology (ENT)": { Icon: Ear, from: "#fdba74", to: "#ea580c" },
  Pathology: { Icon: Microscope, from: "#34d399", to: "#059669" },
  Pediatrics: { Icon: ToyBrick, from: "#fde047", to: "#f59e0b" },
  "Physical Medicine and Rehabilitation": { Icon: Accessibility, from: "#5eead4", to: "#0f766e" },
  "Plastic Surgery": { Icon: Sparkles, from: "#f0abfc", to: "#c026d3" },
  Psychiatry: { Icon: MessageCircleHeart, from: "#a78bfa", to: "#db2777" },
  "Radiation Oncology": { Icon: Radiation, from: "#bef264", to: "#16a34a" },
  Urology: { Icon: Bean, from: "#7dd3fc", to: "#0369a1" },
};

/** For specialties the student adds: match by words in the name. */
const KEYWORDS: [RegExp, string][] = [
  [/cardi|heart/i, "Cardiology (via Internal Medicine)"],
  [/neurosurg/i, "Neurosurgery"],
  [/neuro/i, "Neurology"],
  [/derm|skin/i, "Dermatology"],
  [/radiation|onc/i, "Radiation Oncology"],
  [/radiol|imaging/i, "Diagnostic Radiology"],
  [/emerg|\bem\b|trauma|critical/i, "Emergency Medicine"],
  [/anesth|pain/i, "Anesthesiology"],
  [/ortho|sports|bone|spine/i, "Orthopaedic Surgery"],
  [/ophth|eye|retina/i, "Ophthalmology"],
  [/\bent\b|otolar|\bears?\b/i, "Otolaryngology (ENT)"],
  [/patho|lab/i, "Pathology"],
  [/pediatr|child|neonat/i, "Pediatrics"],
  [/\bob\b|gyn|obstet|matern/i, "Obstetrics and Gynecology"],
  [/psych|mental|behav/i, "Psychiatry"],
  [/plastic|cosmetic|aesthetic/i, "Plastic Surgery"],
  [/urol|kidney|nephro/i, "Urology"],
  [/rehab|pm&r|physiat/i, "Physical Medicine and Rehabilitation"],
  [/family|primary|rural/i, "Family Medicine"],
  [/surg/i, "General Surgery"],
];

const FALLBACK: Art = { Icon: Stethoscope, from: "#a5b4fc", to: "#8b5cf6" };

export function specialtyArt(name: string, dataKey?: string): Art {
  if (dataKey && ART[dataKey]) return ART[dataKey];
  if (ART[name]) return ART[name];
  const hit = KEYWORDS.find(([re]) => re.test(name));
  return hit ? ART[hit[1]] : FALLBACK;
}

interface Props {
  name: string;
  dataKey?: string;
  /** Tailwind size classes for the badge, e.g. "h-10 w-10". */
  className?: string;
  /** Icon size as a fraction of the badge. */
  iconClassName?: string;
}

/** A colorful rounded badge with a white icon for the specialty. Decorative: the name is always shown next to it. */
export function SpecialtyIcon({ name, dataKey, className = "h-10 w-10 rounded-xl", iconClassName = "h-1/2 w-1/2" }: Props) {
  const { Icon, from, to } = specialtyArt(name, dataKey);
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center text-white shadow-sm ${className}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
    >
      <Icon className={iconClassName} strokeWidth={2} />
    </span>
  );
}
