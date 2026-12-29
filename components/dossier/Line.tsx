"use client";

import { type ReactNode, useEffect, useRef } from "react";

/**
 * One line of type, as wide as the page. The size is a guess until the font
 * has loaded and it can be measured. `as` is the text to size it by, if that's
 * not what it says yet, and `squeeze` narrows what it does say to match.
 */
export default function Line({
  children,
  as,
  squeeze = false,
  className = "",
}: {
  children: ReactNode;
  as?: string;
  squeeze?: boolean;
  className?: string;
}) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = outer.current;
    const text = inner.current;
    if (!box || !text) return;
    const fit = () => {
      const room = box.clientWidth;
      const measured = ruler.current ?? text;
      const size = Number.parseFloat(getComputedStyle(box).fontSize);
      const width = measured.offsetWidth;
      if (!room || !width || !size) return;
      box.style.fontSize = `${Math.min((size * room) / width, window.innerHeight * 0.46)}px`;
      if (squeeze && ruler.current)
        text.style.transform = `scaleX(${ruler.current.offsetWidth / text.offsetWidth})`;
    };
    fit();
    document.fonts?.ready.then(fit);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => observer.disconnect();
  });

  return (
    <span className={`line ${className}`} ref={outer}>
      <span className="line-text" ref={inner}>
        {children}
      </span>
      {as && (
        // Drawn by CSS, so the page's text doesn't say everything twice.
        <span
          className="line-ruler"
          ref={ruler}
          aria-hidden="true"
          data-text={as}
        />
      )}
    </span>
  );
}
