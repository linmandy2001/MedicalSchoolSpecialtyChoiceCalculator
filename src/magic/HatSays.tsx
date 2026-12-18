import { Hat } from "./Hat";
import { useTypewriter } from "./useTypewriter";

interface Props {
  text: string;
  pondering?: boolean;
  celebrate?: boolean;
}

/** The hat as a chat avatar with a message bubble. Screen readers get the full line at once. */
export function HatSays({ text, pondering = false, celebrate = false }: Props) {
  const { shown, typing, skip } = useTypewriter(text);

  return (
    <div className="flex items-start gap-3 text-left">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white shadow-md ring-2 ring-white sm:h-16 sm:w-16">
        <Hat speaking={typing} pondering={pondering} celebrate={celebrate} playful className="h-12 w-12 sm:h-14 sm:w-14" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-medium opacity-70">Mortimer · Matching Hat</p>
        <div
          className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[0.95rem] leading-relaxed text-neutral-800 shadow-sm ring-1 ring-black/5"
          onClick={skip}
        >
          <p className="sr-only">Mortimer the hat says: {text}</p>
          <p aria-hidden="true" className="min-h-[1.5em]">
            {shown}
            {typing && <span className="ml-0.5 inline-block h-4 w-[3px] animate-pulse rounded bg-neutral-400 align-middle" />}
          </p>
        </div>
      </div>
    </div>
  );
}
