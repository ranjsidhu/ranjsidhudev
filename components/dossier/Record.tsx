"use client";

import { useEffect, useRef } from "react";
import { CAREER } from "@/constants";
import type { CareerEntry } from "@/types";

/** Printed as a solid bar, then declassified in the order you'd read it. */
const Wipe = ({ children, after }: { children: string; after: number }) => (
  <span className="wipe" style={{ animationDelay: `${after}ms` }}>
    {children}
  </span>
);

function Page({ entry }: { entry: CareerEntry }) {
  const { title, role, dates, text, tech, later } = entry;
  return (
    <div className="file-page">
      <h3>{title}</h3>
      <p>{role}</p>
      <p className="dates">{dates}</p>
      {text.map((paragraph, i) => (
        <p key={paragraph}>
          <Wipe after={350 + i * 250}>{paragraph}</Wipe>
        </p>
      ))}
      {later && (
        <>
          <h4>{later.title}</h4>
          <p className="dates">{later.dates}</p>
          {later.text.map((paragraph) => (
            <p key={paragraph}>
              <Wipe after={750}>{paragraph}</Wipe>
            </p>
          ))}
        </>
      )}
      {tech.length > 0 && (
        <p>
          <strong>Built with</strong>{" "}
          <Wipe after={1100}>{tech.join(", ")}</Wipe>
        </p>
      )}
    </div>
  );
}

/** The whole career, plainly, behind five bars. One's always open. */
export default function Record({
  open,
  seen,
  onOpen,
  onSpot,
}: {
  open: number;
  seen: boolean;
  onOpen: (file: number) => void;
  /** Where there's space for the scan, from -1 on the left to 1 on the right. */
  onSpot: (x: number) => void;
}) {
  const files = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const read = () => {
      const file = CAREER.findIndex(
        ({ id }) => `#${id}` === window.location.hash,
      );
      if (file >= 0) onOpen(file);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [onOpen]);

  useEffect(() => {
    const measure = () => {
      const bar = files.current?.querySelector("button")?.offsetWidth ?? 0;
      const all = window.innerWidth;
      const page = all - bar * CAREER.length;
      onSpot((2 * (bar * (open + 1) + page * 0.8)) / all - 1);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, onSpot]);

  const pick = (file: number) => {
    onOpen(file);
    // On a phone, the one that just closed may have been above this one.
    if (window.innerWidth < 900)
      requestAnimationFrame(() =>
        files.current?.children[file].scrollIntoView(),
      );
  };

  return (
    <section
      className="record"
      id="record"
      aria-labelledby="record-title"
      data-target={RECORD}
      data-stop
      data-seen={seen}
    >
      <header>
        <h2 id="record-title">Declassified</h2>
        <p>Every job in plain English. Pick a bar.</p>
      </header>
      <ul className="files" ref={files}>
        {CAREER.map((entry, i) => (
          <li
            key={entry.id}
            id={entry.id}
            className="file"
            data-open={open === i}
          >
            <button
              type="button"
              aria-expanded={open === i}
              aria-controls={`${entry.id}-page`}
              onClick={() => pick(i)}
            >
              <span>{entry.title.split(",")[0]}</span>{" "}
              <span>{entry.dates.match(/\d{4}/)?.[0]}</span>
            </button>
            <div className="file-body" id={`${entry.id}-page`}>
              <Page entry={entry} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What the scan calls this section. What it shows depends on the file. */
const RECORD = 8;

export { RECORD };
