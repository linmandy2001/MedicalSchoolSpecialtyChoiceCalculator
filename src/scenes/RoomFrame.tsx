import type { ReactNode } from "react";
import { HatSays } from "../magic/HatSays";
import { STEPS, type StepId } from "./scenes";

interface Props {
  step: StepId;
  title: string;
  subtitle: string;
  hatLine: string;
  pondering?: boolean;
  celebrate?: boolean;
  /** Extra content inside the hero panel, below the hat. */
  hero?: ReactNode;
  children: ReactNode;
}

/** Shared layout for each step: a soft gradient hero with the hat, then the step's content. */
export function RoomFrame({ step, title, subtitle, hatLine, pondering, celebrate, hero, children }: Props) {
  const index = STEPS.findIndex((s) => s.id === step);
  const meta = STEPS[index];
  return (
    <section aria-labelledby="room-title" className="space-y-6">
      <div className={`${meta.mesh} ${meta.dark ? "on-dark text-white" : "text-neutral-900"} overflow-hidden rounded-[2rem] px-5 py-8 sm:px-10 sm:py-12`}>
        <div className="mx-auto max-w-2xl text-center">
          <p className={`text-sm font-medium ${meta.dark ? "text-white/75" : "text-neutral-500"}`}>
            Step {index + 1} of {STEPS.length}
            {meta.optional && " · Optional"}
          </p>
          <h1 id="room-title" className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl" tabIndex={-1} data-scene-heading>
            {title}
          </h1>
          <p className={`mx-auto mt-3 max-w-lg ${meta.dark ? "text-white/80" : "text-neutral-600"}`}>{subtitle}</p>
        </div>
        <div className={`mx-auto mt-8 max-w-xl ${meta.dark ? "text-white" : "text-neutral-900"}`}>
          <HatSays text={hatLine} pondering={pondering} celebrate={celebrate} />
        </div>
        {hero}
      </div>
      {children}
    </section>
  );
}
