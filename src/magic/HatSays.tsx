import { Hat } from "./Hat";
import { useTypewriter } from "./useTypewriter";

interface Props {
  text: string;
  pondering?: boolean;
  size?: "sm" | "lg";
}

/** The hat with a speech bubble. Screen readers get the full line at once. */
export function HatSays({ text, pondering = false, size = "sm" }: Props) {
  const { shown, typing, skip } = useTypewriter(text);
  const hatSize = size === "lg" ? "h-36 w-36 sm:h-44 sm:w-44" : "h-24 w-24 sm:h-28 sm:w-28";

  return (
    <div className="flex items-end gap-3 sm:gap-5">
      <Hat speaking={typing} pondering={pondering} className={`${hatSize} shrink-0 drop-shadow-[0_10px_14px_rgba(80,50,20,0.35)]`} />
      <div
        className="parchment relative mb-6 min-h-[4.5rem] flex-1 rounded-2xl px-4 py-3 text-base italic leading-snug sm:px-5 sm:text-lg"
        onClick={skip}
      >
        <span
          className="absolute -left-2 bottom-4 h-4 w-4 rotate-45 bg-[#fcf5e4] shadow-[-1px_1px_0_rgb(160_120_60/0.28)]"
          aria-hidden="true"
        />
        <p className="sr-only">Mortimer the hat says: {text}</p>
        <p aria-hidden="true">
          {shown}
          {typing && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-ink-700 align-middle" />}
        </p>
      </div>
    </div>
  );
}
