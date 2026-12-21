"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGE_EVENT = "kw-stored-choice-change";
/** Copia en memoria: con el almacenamiento bloqueado la elección dura hasta recargar. */
const memory = new Map<string, string>();

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Preferencia de interfaz recordada en `localStorage` (p. ej. lista o cuadrícula). El HTML
 * del servidor y la hidratación usan `fallback`; un valor guardado que ya no es una opción
 * válida se ignora.
 */
export function useStoredChoice<T extends string>(
  key: string,
  options: readonly T[],
  fallback: T,
): [T, (next: T) => void] {
  const read = () => {
    try {
      const stored = localStorage.getItem(key) ?? memory.get(key);
      return options.find((option) => option === stored) ?? fallback;
    } catch {
      return options.find((option) => option === memory.get(key)) ?? fallback;
    }
  };
  const value = useSyncExternalStore(subscribe, read, () => fallback);
  const set = useCallback(
    (next: T) => {
      memory.set(key, next);
      try {
        localStorage.setItem(key, next);
      } catch {}
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [key],
  );
  return [value, set];
}
