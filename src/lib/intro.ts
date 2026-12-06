import { useSyncExternalStore } from "react";

/** Tiny global store: has the splash screen finished? */
let introDone = false;
const listeners = new Set<() => void>();

export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function onIntroDone(cb: () => void) {
  if (introDone) {
    cb();
    return () => {};
  }
  const wrapped = () => cb();
  listeners.add(wrapped);
  return () => listeners.delete(wrapped);
}

export const isIntroDone = () => introDone;

export function useIntroDone() {
  return useSyncExternalStore(subscribe, () => introDone, () => introDone);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouchDevice = () =>
  typeof window !== "undefined" &&
  !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
