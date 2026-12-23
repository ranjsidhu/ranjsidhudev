"use client";

import { useEffect, useState } from "react";

type Point = { x: number; y: number };

/**
 * One line down the margin, with a branch under the text to each phrase.
 * `spine` is negative: it sits to the left of the text column.
 */
const threadPath = (points: Point[], spine: number): string =>
  points.length < 2
    ? ""
    : `M${spine} ${points[0].y}V${points[points.length - 1].y}${points
        .map(({ x, y }) => `M${spine} ${y}H${x}`)
        .join("")}`;

/** Draws a thread through every element in `container` matching `selector`. */
export default function Threads({
  container,
  selector,
}: {
  container: React.RefObject<HTMLElement | null>;
  selector: string | null;
}) {
  const [points, setPoints] = useState<Point[]>([]);
  const [spine, setSpine] = useState(0);

  useEffect(() => {
    const el = container.current;
    if (!el || !selector) {
      setPoints([]);
      return;
    }
    const measure = () => {
      const base = el.getBoundingClientRect();
      // Halfway into the gutter on a wide screen, just off the text on a phone.
      setSpine(window.innerWidth > 896 ? -28 : -10);
      setPoints(
        [...el.querySelectorAll(selector)].map((node) => {
          // A phrase can wrap, so aim for its first line.
          const box = node.getClientRects()[0] ?? node.getBoundingClientRect();
          return {
            x: Math.round(box.x - base.x),
            y: Math.round(box.bottom - base.y),
          };
        }),
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [container, selector]);

  if (points.length < 2) return null;
  return (
    <svg className="threads" aria-hidden="true">
      <path key={selector} pathLength={1} d={threadPath(points, spine)} />
    </svg>
  );
}

export { threadPath };
