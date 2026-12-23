"use client";

import { useRef } from "react";
import { CAREER } from "@/constants";
import { plainText } from "@/lib/reading";

const SMALL_PRINT = `${plainText(CAREER)} `.repeat(5);

/**
 * The opening headline, with a glass that shows the small print behind it.
 * The glass drifts by itself until a pointer takes hold of it.
 */
export default function Hero() {
  const hero = useRef<HTMLElement>(null);

  const follow = (event: React.PointerEvent) => {
    const el = hero.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    el.dataset.held = "";
    el.style.setProperty("--glass-x", `${event.clientX - box.left}px`);
    el.style.setProperty("--glass-y", `${event.clientY - box.top}px`);
  };

  return (
    <section className="hero" ref={hero} onPointerMove={follow}>
      <div className="hero-face">
        <h1>
          Read me <span>closely.</span>
        </h1>
        <p className="hero-intro">
          I&apos;m Ranj Sidhu, a tech lead at IBM. My team is building a
          platform that detects plagiarism by reading text three ways: lexical,
          semantic and discrepancy. So I pointed the same three at my own
          career.
        </p>
      </div>
      <div className="hero-under" aria-hidden="true">
        <p className="hero-print">{SMALL_PRINT}</p>
        <p className="hero-ghost">
          Read me <span>closely.</span>
        </p>
      </div>
      <div className="hero-glass" aria-hidden="true" />
    </section>
  );
}
