"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { REFUSALS } from "@/constants";
import { useStill } from "./still";

type Props = {
  children: ReactNode;
  /** Won't ever come off. */
  stuck?: boolean;
  /** Comes off, but there are this many more underneath. */
  layers?: number;
  onOpen?: () => void;
};

/** How far a bar has to be dragged before it comes away. */
const TEARS_AT = 70;

/** A redaction. Drag it off, or just press it. */
export default function Bar({ children, stuck, layers = 0, onOpen }: Props) {
  const still = useStill();
  const [left, setLeft] = useState(layers + 1);
  const [pulls, setPulls] = useState(0);
  const bar = useRef<HTMLButtonElement>(null);
  const grip = useRef<{ x: number; y: number; dx: number; dy: number } | null>(
    null,
  );
  const spring = useRef(0);
  const torn = useRef(false);

  useEffect(() => () => cancelAnimationFrame(spring.current), []);

  const pose = (x: number, y: number) => {
    const el = bar.current;
    if (!el) return;
    if (stuck) {
      // It stretches like it's been glued down at one end.
      const pull = Math.hypot(x, y);
      const give = pull / (1 + pull / 160);
      const ratio = pull ? give / pull : 0;
      el.style.transform = `translate(${x * ratio * 0.5}px, ${y * ratio * 0.5}px) rotate(${y * ratio * 0.05}deg) scaleX(${1 + (Math.abs(x) * ratio) / 500})`;
    } else
      el.style.transform = `translate(${x}px, ${y}px) rotate(${x * 0.03 + y * 0.02}deg)`;
  };

  const springBack = (x: number, y: number) => {
    let [px, py, vx, vy] = [x, y, 0, 0];
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      vx += (-px * 420 - vx * 11) * dt;
      vy += (-py * 420 - vy * 11) * dt;
      px += vx * dt;
      py += vy * dt;
      if (Math.abs(px) + Math.abs(py) + Math.abs(vx) + Math.abs(vy) < 2)
        return pose(0, 0);
      pose(px, py);
      spring.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(spring.current);
    if (still) pose(0, 0);
    else spring.current = requestAnimationFrame(step);
  };

  /** Leaves a copy of the bar to fall off the page, and uncovers the word. */
  const tear = (dx: number, dy: number) => {
    const el = bar.current;
    if (el?.animate && !still) {
      const box = el.getBoundingClientRect();
      const ghost = document.createElement("span");
      ghost.className = "falling-bar";
      Object.assign(ghost.style, {
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${el.offsetWidth}px`,
        height: `${el.offsetHeight}px`,
      });
      document.body.append(ghost);
      const drift = dx * 1.6 || (Math.random() - 0.5) * 240;
      const turn = (drift > 0 ? 1 : -1) * (20 + Math.random() * 50);
      const drop = window.innerHeight - box.top + 300;
      const lift = dy < 0 ? dy : -70;
      const falling = ghost.animate(
        [
          { transform: "none", easing: "cubic-bezier(0.2,0.7,0.5,1)" },
          {
            transform: `translate(${drift * 0.35}px, ${lift}px) rotate(${turn * 0.25}deg)`,
            offset: 0.22,
            easing: "cubic-bezier(0.5,0,0.9,0.6)",
          },
          { transform: `translate(${drift}px, ${drop}px) rotate(${turn}deg)` },
        ],
        1000,
      );
      falling.onfinish = () => ghost.remove();
      falling.oncancel = () => ghost.remove();
    }
    if (el) el.style.transform = "";
    if (left === 1) onOpen?.();
    setLeft(left - 1);
  };

  const pull = (dx = 0, dy = 0) => {
    if (stuck) {
      setPulls(pulls + 1);
      springBack(dx || 60, dy || -24);
    } else tear(dx, dy);
  };

  return (
    <span className="redacted" data-open={left === 0}>
      <span className="redacted-word" aria-hidden={left > 0}>
        {children}
      </span>
      {left > 0 && (
        <button
          ref={bar}
          type="button"
          className="bar"
          key={`bar-${left}`}
          style={{
            inset: `${(layers + 1 - left) * 9}% ${(layers + 1 - left) * 5}%`,
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            grip.current = { x: event.clientX, y: event.clientY, dx: 0, dy: 0 };
            torn.current = false;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            const held = grip.current;
            if (!held) return;
            held.dx = event.clientX - held.x;
            held.dy = event.clientY - held.y;
            pose(held.dx, held.dy);
          }}
          onPointerUp={() => {
            const held = grip.current;
            grip.current = null;
            if (!held) return;
            const far = Math.hypot(held.dx, held.dy);
            if (far < 6) return;
            // The click that follows a drag isn't another pull.
            torn.current = true;
            if (far > TEARS_AT || stuck) pull(held.dx, held.dy);
            else springBack(held.dx, held.dy);
          }}
          onPointerCancel={() => {
            grip.current = null;
            pose(0, 0);
          }}
          onClick={() => {
            if (torn.current) torn.current = false;
            else pull();
          }}
        >
          <span className="sr-only">Redacted. Pull off the bar.</span>
        </button>
      )}
      {stuck && (
        <span className="refusal" role="status" key={`refusal-${pulls}`}>
          {pulls > 0 && REFUSALS[(pulls - 1) % REFUSALS.length]}
        </span>
      )}
    </span>
  );
}
