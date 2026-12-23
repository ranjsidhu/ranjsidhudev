import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Lens } from "@/types";

let current: Lens = "plain";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const apply = (lens: Lens) => {
  current = lens;
  // The colours hang off <html> so the header and footer change too.
  document.documentElement.dataset.lens = lens;
  for (const listener of listeners) listener();
};

/** Puts a lens over the page, spreading from `origin` where supported. */
const setLens = (lens: Lens, origin?: { x: number; y: number }) => {
  if (lens === current) return;
  const still =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!origin || still || !document.startViewTransition) {
    apply(lens);
    return;
  }
  const { style } = document.documentElement;
  style.setProperty("--from-x", `${origin.x}px`);
  style.setProperty("--from-y", `${origin.y}px`);
  document.startViewTransition(() => flushSync(() => apply(lens)));
};

const useLens = (): Lens =>
  useSyncExternalStore(
    subscribe,
    () => current,
    () => "plain" as const,
  );

export { setLens, useLens };
