"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const CHANGED = "order-storage";

/** State that survives a reload and is gone when the tab closes. */
export function useStored<T>(key: string, empty: T): [T, (value: T) => void] {
  const raw = useSyncExternalStore(subscribe, () => sessionStorage.getItem(key), () => null);
  const value = useMemo(() => {
    try {
      return raw === null ? empty : (JSON.parse(raw) as T);
    } catch {
      return empty;
    }
  }, [raw, empty]);
  const save = useCallback(
    (next: T) => {
      sessionStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(CHANGED));
    },
    [key],
  );
  return [value, save];
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}
