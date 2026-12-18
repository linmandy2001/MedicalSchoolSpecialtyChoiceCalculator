import { useEffect, useState } from "react";

/** useState that persists to localStorage. Falls back to `initial` on bad or missing data. */
export function useLocalStorage<T>(key: string, initial: T, isValid: (v: unknown) => boolean = () => true) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) return parsed as T;
      }
    } catch {
      // Ignore unreadable storage and use the default.
    }
    return initial;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable: keep working in memory.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
