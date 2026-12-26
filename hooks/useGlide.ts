import { useEffect } from "react";
import { nextStop } from "@/lib/dossier/stops";

const KEYS: Record<string, 1 | -1> = {
  ArrowDown: 1,
  PageDown: 1,
  " ": 1,
  ArrowUp: -1,
  PageUp: -1,
};

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const sections = () => [
  ...document.querySelectorAll<HTMLElement>("[data-stop]"),
];

/** Where a link to part of the page should end up. */
const placeFor = (hash: string) => {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  // Files are stacked on a narrow screen, so go to the file and not the pile.
  return window.innerWidth < 900
    ? el
    : (el?.closest<HTMLElement>("[data-stop]") ?? el);
};

/**
 * One push of the wheel, one section. Touch screens get the same from scroll
 * snapping in the CSS, and anybody who'd rather things didn't move gets
 * ordinary scrolling.
 */
export default function useGlide() {
  useEffect(() => {
    if (window.location.hash)
      placeFor(window.location.hash)?.scrollIntoView({ behavior: "instant" });

    const matches = (query: string) => window.matchMedia(query).matches;
    if (
      matches("(prefers-reduced-motion: reduce)") ||
      matches("(pointer: coarse)")
    ) {
      const land = () => placeFor(window.location.hash)?.scrollIntoView();
      window.addEventListener("hashchange", land);
      return () => window.removeEventListener("hashchange", land);
    }

    let frame = 0;
    let landed = 0;
    let lastPush = 0;
    let lastSize = 0;
    let spent = false;

    const glide = (to: number) => {
      cancelAnimationFrame(frame);
      const from = window.scrollY;
      const far = Math.abs(to - from) / window.innerHeight;
      const length = Math.min(1500, 750 + far * 130);
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / length));
        window.scrollTo({
          top: from + (to - from) * ease(t),
          behavior: "instant",
        });
        frame = t < 1 ? requestAnimationFrame(step) : 0;
        if (!frame) landed = now;
      };
      frame = requestAnimationFrame(step);
    };
    const goal = (way: 1 | -1) =>
      nextStop(window.scrollY, way, {
        tops: sections().map(
          (el) => el.getBoundingClientRect().top + window.scrollY,
        ),
        view: window.innerHeight,
        end: document.documentElement.scrollHeight - window.innerHeight,
      });
    const covered = () => document.querySelector(".burnt") !== null;

    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || covered()) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (!event.deltaY) return;
      const now = performance.now();
      const size = Math.abs(event.deltaY) * (event.deltaMode ? 30 : 1);
      // A trackpad keeps coasting after it's been let go. That's still the
      // same push, until it stops, speeds up, or has gone on for too long.
      const fresh =
        now - lastPush > 90 ||
        size > lastSize * 1.6 + 8 ||
        (now - landed > 450 && size >= 40);
      lastPush = now;
      lastSize = size;
      if (frame || (spent && !fresh)) {
        event.preventDefault();
        return;
      }
      spent = false;
      const to = goal(event.deltaY > 0 ? 1 : -1);
      if (to === null) return;
      event.preventDefault();
      spent = true;
      glide(to);
    };

    const key = (event: KeyboardEvent) => {
      const way = KEYS[event.key];
      const on = event.target instanceof Element ? event.target : null;
      if (!way || event.defaultPrevented || covered()) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (on?.closest("input, textarea, select")) return;
      if (event.key === " " && on?.closest("button, a")) return;
      if (frame) return event.preventDefault();
      const to = goal(event.key === " " && event.shiftKey ? -1 : way);
      if (to === null) return;
      event.preventDefault();
      glide(to);
    };

    const click = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey)
        return;
      const link =
        event.target instanceof Element &&
        event.target.closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link ? link.getAttribute("href") : null;
      const place = hash && placeFor(hash);
      if (!place) return;
      event.preventDefault();
      window.history.pushState(null, "", hash);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      place.setAttribute("tabindex", "-1");
      place.focus({ preventScroll: true });
      // Let whatever the link opened finish changing the page first.
      requestAnimationFrame(() =>
        glide(
          Math.min(
            place.getBoundingClientRect().top + window.scrollY,
            document.documentElement.scrollHeight - window.innerHeight,
          ),
        ),
      );
    };

    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, []);
}
