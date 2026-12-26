"use client";

import { useEffect, useRef, useState } from "react";
import { useStill } from "./still";

const NOISE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const STEPS = 16;

/** Text that arrives scrambled and sorts itself out, left to right. */
export default function Decode({ children }: { children: string }) {
  const still = useStill();
  const ref = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(STEPS);

  useEffect(() => {
    if (still || !ref.current || typeof IntersectionObserver === "undefined")
      return;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStep(0);
      },
      { threshold: 0.4 },
    );
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [still]);

  useEffect(() => {
    if (step >= STEPS) return;
    const timer = setTimeout(() => setStep(step + 1), 45);
    return () => clearTimeout(timer);
  }, [step]);

  const sorted = still ? 1 : step / STEPS;
  return (
    <span ref={ref}>
      {[...children]
        .map((letter, i) =>
          letter === " " || i < sorted * children.length
            ? letter
            : NOISE[(step * 7 + i * 13) % NOISE.length],
        )
        .join("")}
    </span>
  );
}
