"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CAREER } from "@/constants";
import { useCamera } from "@/hooks/useCamera";
import { placeScenes, SHEET } from "@/lib/zoom";
import { DIFFERENCES, type DifferenceId, SCENES, SLOTS } from "./Scenes";

/** The scene each chapter opens on; a `later` half takes the one after. */
const FIRST_SCENE: Record<string, number> = {
  "cv-generator": 1,
  lighthouse: 2,
  chatbot: 3,
  degree: 5,
  plagiarism: 6,
};

const MARKS = [
  { label: "2022", id: "cv-generator", scenes: "0 1" },
  { label: "2023", id: "lighthouse", scenes: "2" },
  { label: "2024", id: "chatbot", scenes: "3 4" },
  { label: "2026", id: "degree", scenes: "5" },
  { label: "Now", id: "plagiarism", scenes: "6 7 8" },
];

const CHAPTERS = [...CAREER].reverse();
const START = placeScenes(0, SLOTS)[0] ?? { x: 0, y: 0 };

const Tech = ({ names }: { names: string[] }) =>
  names.length > 0 && (
    <p className="tech">
      <span>Built with</span> {names.join(", ")}
    </p>
  );

export default function Zoom() {
  const root = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<ReadonlySet<DifferenceId>>(new Set());
  useCamera(root, SLOTS);

  const find = (id: DifferenceId) => setFound(new Set(found).add(id));
  const all = found.size === DIFFERENCES.length;

  return (
    <div className="zoom" ref={root}>
      <div className="view">
        <svg
          data-stage=""
          data-at="0"
          viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {SCENES.map((_, i) => i)
            .reverse()
            .map((i) => {
              const Scene = SCENES[i];
              return (
                <svg
                  key={i}
                  data-scene={i}
                  viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
                  x={START.x}
                  y={START.y}
                  width={SHEET.width}
                  height={SHEET.height}
                  style={i ? { display: "none" } : undefined}
                  aria-hidden="true"
                >
                  <Scene found={found} onFind={find} />
                </svg>
              );
            })}
        </svg>
        <p className="readout" aria-hidden="true">
          <span data-readout="">1</span>&times; further out
        </p>
        <nav className="marks" aria-label="Years">
          {MARKS.map(({ label, id, scenes }) => (
            <a key={id} href={`#${id}`} data-mark={scenes}>
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="captions">
        <section className="caption caption-first" data-stop="">
          <h1>Zoom out</h1>
          <p>
            I&apos;m Ranj Sidhu, a tech lead at IBM building AI for the public
            sector. I started with one small tool. Scroll, and see how much more
            there is to the picture now.
          </p>
          <a href="#plagiarism">Skip to what I do now</a>
        </section>

        {CHAPTERS.map(({ id, title, dates, role, text, tech, later }) => (
          <article key={id} id={id} className="chapter">
            <div className="caption" data-stop={FIRST_SCENE[id]}>
              <h2>{title}</h2>
              <p className="caption-role">
                <strong>{role}</strong>
                <span>{dates}</span>
              </p>
              {text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {id === "plagiarism" && (
                <div className="spot-it">
                  <p aria-live="polite">
                    {all
                      ? `All three: ${DIFFERENCES.map(({ label }) => label.toLowerCase()).join(", ")}.`
                      : `Try the discrepancy check yourself. The copy has three differences, and you've found ${found.size || "none"}.`}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setFound(new Set(all ? [] : DIFFERENCES.map((d) => d.id)))
                    }
                  >
                    {all ? "Hide them again" : "Show me"}
                  </button>
                </div>
              )}
              <Tech names={tech} />
            </div>
            {later && (
              <div className="caption" data-stop={FIRST_SCENE[id] + 1}>
                <h3>{later.title}</h3>
                <p className="caption-role">
                  <span>{later.dates}</span>
                </p>
                {later.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
          </article>
        ))}

        <section className="caption caption-last" data-stop="">
          <h2>That&apos;s the picture so far</h2>
          <p>
            I&apos;m SC cleared, and always happy to talk about a role or a
            project.
          </p>
          <Link className="button" href="/contact">
            Get in touch
          </Link>
        </section>
      </div>
    </div>
  );
}
