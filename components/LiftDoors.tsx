"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { floorFor } from "@/constants";

const CLOSE_MS = 420;
const OPEN_MS = 600;
// If a page never arrives, let the visitor out again.
const STUCK_MS = 6000;

type Phase = "idle" | "closing" | "opening";

/** The internal path a click would navigate to, or null to leave it alone. */
const destination = (event: MouseEvent): string | null => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    !(event.target instanceof Element)
  )
    return null;

  const link = event.target.closest("a");
  if (!link?.href || link.target || link.hasAttribute("download")) return null;

  const url = new URL(link.href);
  if (
    url.origin !== window.location.origin ||
    url.pathname === window.location.pathname
  )
    return null;
  return url.pathname + url.search + url.hash;
};

/** Closes lift doors over the page while moving between floors. */
export default function LiftDoors() {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [target, setTarget] = useState("");
  const departed = useRef(pathname);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onClick = (event: MouseEvent) => {
      const href = destination(event);
      if (!href) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // next/link skips its own navigation once the click is prevented.
      event.preventDefault();
      clearTimeout(timer);
      setTarget(floorFor(href.split(/[?#]/)[0]));
      setPhase("closing");
      timer = setTimeout(() => router.push(href), CLOSE_MS);
    };

    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      clearTimeout(timer);
    };
  }, [router]);

  useEffect(() => {
    if (departed.current === pathname) return;
    departed.current = pathname;
    setPhase((current) => (current === "closing" ? "opening" : current));
  }, [pathname]);

  useEffect(() => {
    if (phase === "idle") return;
    const timer = setTimeout(
      () => setPhase(phase === "closing" ? "opening" : "idle"),
      phase === "closing" ? STUCK_MS : OPEN_MS,
    );
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "idle") return null;

  return (
    <div className="lift" data-phase={phase} aria-hidden="true">
      <span className="lift-door" />
      <span className="lift-door" />
      <span className="lift-floor">{target}</span>
    </div>
  );
}
