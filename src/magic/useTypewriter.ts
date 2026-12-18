import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Reveals `text` a few characters at a time. Returns the visible part and whether it is still typing. */
export function useTypewriter(text: string, speed = 22) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(timer);
          return c;
        }
        return c + 2;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [text, speed]);

  const done = count >= text.length;
  return { shown: done ? text : text.slice(0, count), typing: !done, skip: () => setCount(text.length) };
}

export { prefersReducedMotion };
