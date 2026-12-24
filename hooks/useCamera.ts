import { type RefObject, useEffect } from "react";
import {
  cameraAt,
  type Hold,
  magnification,
  placeScenes,
  SHEET,
  type Slot,
} from "@/lib/zoom";

/** When captions sit below the drawings. Matches the rule in globals.css. */
const STACKED = "(max-width: 899px) and (orientation: portrait)";

/** Nothing smaller than this many sheet units is worth drawing. */
const TOO_SMALL = 1.5;

/**
 * Moves the scenes inside `root` as the page scrolls. The captions, marked
 * with `data-stop`, decide where the camera rests; the gaps between them are
 * where it moves.
 */
const useCamera = (root: RefObject<HTMLElement | null>, slots: Slot[]) => {
  useEffect(() => {
    const el = root.current;
    const stage = el?.querySelector<SVGSVGElement>("[data-stage]");
    if (!el || !stage) return;
    // Drawn outermost first, so put them back in order.
    const scenes = [
      ...stage.querySelectorAll<SVGElement>("[data-scene]"),
    ].reverse();
    const stops = [...el.querySelectorAll<HTMLElement>("[data-stop]")];
    const marks = [...el.querySelectorAll<HTMLElement>("[data-mark]")];
    const readout = el.querySelector("[data-readout]");
    const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let holds: Hold[] = [];
    let shown = -1;
    let frame = 0;
    let before = 0;

    const measure = () => {
      const { width, height } = stage.getBoundingClientRect();
      const unit = Math.max(width / SHEET.width, height / SHEET.height) || 1;
      const across = width / unit;
      const down = height / unit;
      const stacked = window.matchMedia?.(STACKED).matches;
      // Crop towards the part of each drawing the captions leave clear.
      const left = Math.min(
        SHEET.width - across,
        Math.max(0, stacked ? 985 - across / 2 : 1450 - across),
      );
      stage.setAttribute(
        "viewBox",
        `${left} ${(SHEET.height - down) / 2} ${across} ${down}`,
      );
      const line = window.innerHeight * (stacked ? 0.78 : 0.55);
      holds = stops.map((stop) => {
        const box = stop.getBoundingClientRect();
        const top = box.top + window.scrollY - line;
        return { from: top, to: top + box.height };
      });
    };

    const draw = (camera: number) => {
      shown = camera;
      const placements = placeScenes(camera, slots);
      for (const [i, scene] of scenes.entries()) {
        const place = placements[i];
        const width = place ? place.scale * SHEET.width : 0;
        const visible = width > TOO_SMALL;
        scene.style.display = visible ? "" : "none";
        if (!place || !visible) continue;
        scene.setAttribute("x", String(place.x));
        scene.setAttribute("y", String(place.y));
        scene.setAttribute("width", String(width));
        scene.setAttribute("height", String(place.scale * SHEET.height));
      }
      const nearest = String(Math.round(camera));
      stage.dataset.at = nearest;
      for (const mark of marks) {
        const current = mark.dataset.mark?.split(" ").includes(nearest);
        if (current) mark.setAttribute("aria-current", "true");
        else mark.removeAttribute("aria-current");
      }
      if (readout)
        readout.textContent = Math.round(
          magnification(camera, slots),
        ).toLocaleString("en-GB");
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      const target = cameraAt(window.scrollY, holds);
      if (calm?.matches) {
        frame = 0;
        const stop = Math.round(target);
        if (stop !== shown) draw(stop);
        return;
      }
      const gap = target - shown;
      const settled = Math.abs(gap) < 0.0005;
      draw(settled ? target : shown + gap * (1 - Math.exp(-dt * 11)));
      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      measure();
      wake();
    };

    measure();
    const start = cameraAt(window.scrollY, holds);
    draw(calm?.matches ? Math.round(start) : start);
    const resized = new ResizeObserver(resize);
    resized.observe(el);
    resized.observe(stage);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      resized.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [root, slots]);
};

export { useCamera };
