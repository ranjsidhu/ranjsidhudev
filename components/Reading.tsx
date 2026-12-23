"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { CAREER, IDEAS, LENSES } from "@/constants";
import { setLens, useLens } from "@/hooks/useLens";
import { findEchoes, parseSegments, tokenise } from "@/lib/reading";
import type { IdeaId } from "@/types";
import Threads from "./Threads";

const ECHOES = findEchoes(CAREER);
// Terms are compared in lower case; these are shown as they are written.
const SPELLINGS: Record<string, string> = { ai: "AI", python: "Python" };
const ECHO_TERMS = new Set(ECHOES.map(({ term }) => term));

/** One paragraph, carrying the marks for every lens at once. CSS shows one set. */
function Passage({
  text,
  term,
  idea,
}: {
  text: string;
  term: string;
  idea: IdeaId;
}) {
  return (
    <p>
      {parseSegments(text).map((segment, i) => {
        if (segment.redacted)
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
            <span key={i} className="redacted">
              <span aria-hidden="true">{segment.text}</span>
              <span className="sr-only">(redacted)</span>
            </span>
          );
        const words = tokenise(segment.text).map((piece, j) =>
          piece.term && ECHO_TERMS.has(piece.term) ? (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
              key={j}
              className="echo"
              data-term={piece.term}
              data-on={piece.term === term || undefined}
            >
              {piece.text}
            </span>
          ) : (
            // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
            <Fragment key={j}>{piece.text}</Fragment>
          ),
        );
        return segment.idea ? (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
            key={i}
            className="idea"
            data-idea={segment.idea}
            data-on={segment.idea === idea || undefined}
          >
            {words}
          </span>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
          <Fragment key={i}>{words}</Fragment>
        );
      })}
    </p>
  );
}

export default function Reading() {
  const lens = useLens();
  const [term, setTerm] = useState(ECHOES[0].term);
  const [idea, setIdea] = useState<IdeaId>(IDEAS[0].id);
  const article = useRef<HTMLDivElement>(null);
  const about = LENSES.find(({ id }) => id === lens) ?? LENSES[0];

  // The lens belongs to this page: other pages are always read plain.
  useEffect(() => () => setLens("plain"), []);

  // Pointing at a marked phrase traces it; the margin list does the same by keyboard.
  const trace = (event: React.PointerEvent) => {
    const target = event.target as HTMLElement;
    if (lens === "lexical") {
      const next = target.closest<HTMLElement>("[data-term]")?.dataset.term;
      if (next) setTerm(next);
    } else if (lens === "semantic") {
      const next = target.closest<HTMLElement>("[data-idea]")?.dataset.idea;
      if (next) setIdea(next as IdeaId);
    }
  };

  const selector =
    lens === "lexical"
      ? `[data-term="${term}"]`
      : lens === "semantic"
        ? `[data-idea="${idea}"]`
        : null;

  return (
    <section className="reading" id="text" aria-labelledby="text-title">
      <aside className="margin">
        <div className="margin-note" aria-live="polite">
          <h2 id="text-title">{about.title}</h2>
          <p>{about.summary}</p>
        </div>
        {lens === "plain" && (
          <ul className="margin-list chapters">
            {CAREER.map((entry) => (
              <li key={entry.id}>
                <a href={`#${entry.id}`}>{entry.title}</a>
              </li>
            ))}
          </ul>
        )}
        {lens === "lexical" && (
          <ul className="margin-list words">
            {ECHOES.map((echo) => (
              <li key={echo.term}>
                <button
                  type="button"
                  aria-pressed={echo.term === term}
                  onClick={() => setTerm(echo.term)}
                >
                  {SPELLINGS[echo.term] ?? echo.term}{" "}
                  <span>&times;{echo.count}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {lens === "semantic" && (
          <ul className="margin-list ideas">
            {IDEAS.map(({ id, label }) => (
              <li key={id}>
                <button
                  type="button"
                  data-idea-key={id}
                  aria-pressed={id === idea}
                  onClick={() => setIdea(id)}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
        {lens === "discrepancy" && (
          <p className="margin-key">
            <del>Then</del> <ins>Now</ins>
          </p>
        )}
      </aside>

      <div className="text" ref={article} onPointerOver={trace}>
        <Threads container={article} selector={selector} />
        {CAREER.map((entry) => (
          <article key={entry.id} id={entry.id} className="entry">
            <header>
              <h3>{entry.title}</h3>
              <p>
                {entry.role}
                <br />
                {entry.dates}
              </p>
            </header>
            {lens === "discrepancy" && (
              <ul className="changes" aria-label="What changed">
                {entry.changes.map(({ from, to }) => (
                  <li key={to}>
                    <del>{from}</del> <ins>{to}</ins>
                  </li>
                ))}
              </ul>
            )}
            {entry.text.map((text) => (
              <Passage key={text} text={text} term={term} idea={idea} />
            ))}
            {entry.tech.length > 0 && (
              <p className="entry-tech">
                Built with {entry.tech.slice(0, -1).join(", ")} and{" "}
                {entry.tech.at(-1)}.
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
