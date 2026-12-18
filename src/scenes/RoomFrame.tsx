import type { ReactNode } from "react";
import { HatSays } from "../magic/HatSays";

interface Props {
  eyebrow: string;
  title: string;
  hatLine: string;
  pondering?: boolean;
  children: ReactNode;
}

export function RoomFrame({ eyebrow, title, hatLine, pondering, children }: Props) {
  return (
    <section aria-labelledby="room-title" className="space-y-8">
      <header className="text-center">
        <p className="font-display text-xs uppercase tracking-[0.4em] text-gold-400/80">{eyebrow}</p>
        <h1 id="room-title" className="font-fancy gold-text mt-2 text-3xl sm:text-5xl" tabIndex={-1} data-scene-heading>
          {title}
        </h1>
      </header>
      <div className="mx-auto max-w-2xl">
        <HatSays text={hatLine} pondering={pondering} />
      </div>
      {children}
    </section>
  );
}
