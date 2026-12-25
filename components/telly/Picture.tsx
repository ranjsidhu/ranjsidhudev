"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef } from "react";
import { COLOURS } from "@/constants";
import type { ShowId } from "@/types";
import { useTelly } from "./set";

/** What's on the glass: a drawing, words over it, and a subtitle. */
function Picture({
  show,
  caption,
  overlay,
  children,
}: {
  show: ShowId;
  caption?: ReactNode;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  const { pointer } = useTelly();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const follow = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box?.width) return;
      pointer.x = ((event.clientX - box.left) / box.width) * 800;
      pointer.y = ((event.clientY - box.top) / box.height) * 600;
    };
    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerdown", follow);
    return () => {
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
    };
  }, [pointer]);
  return (
    <div className="picture" data-show={show} ref={ref}>
      <svg viewBox="0 0 800 600" aria-hidden="true">
        {children}
      </svg>
      {overlay}
      <p className="caption" aria-live="polite">
        {caption && <span>{caption}</span>}
      </p>
    </div>
  );
}

type Key = {
  label: string;
  press?: () => void;
  /** Held down, for as long as the pointer or space bar is. */
  hold?: (down: boolean) => void;
  href?: string;
  off?: boolean;
};

/** The coloured keys on the front, in order. Every show is played with them. */
function Keys({ keys, children }: { keys: Key[]; children?: ReactNode }) {
  return (
    <div className="keys">
      {children}
      <ul data-count={keys.length}>
        {keys.map(({ label, press, hold, href, off }, i) => (
          <li key={COLOURS[i]} data-colour={COLOURS[i]}>
            {href ? (
              <Link href={href}>{label}</Link>
            ) : (
              <button
                type="button"
                disabled={off}
                onClick={press}
                {...(hold && {
                  onPointerDown: () => hold(true),
                  onPointerUp: () => hold(false),
                  onPointerLeave: () => hold(false),
                  onPointerCancel: () => hold(false),
                  onKeyDown: (e: React.KeyboardEvent) => {
                    if ((e.key === " " || e.key === "Enter") && !e.repeat)
                      hold(true);
                  },
                  onKeyUp: () => hold(false),
                  onBlur: () => hold(false),
                })}
              >
                {label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Keys, Picture };
