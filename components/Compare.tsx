"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { compareText, SAMPLE_ADVERT, type Verdict } from "@/lib/compare";

const COLUMNS: { verdict: Verdict; title: string; empty: string }[] = [
  { verdict: "direct", title: "On my page too", empty: "No exact matches." },
  {
    verdict: "related",
    title: "Close to something I do",
    empty: "No near matches.",
  },
  {
    verdict: "missing",
    title: "Not on my page",
    empty: "Nothing I recognise as a gap.",
  },
];

export default function Compare() {
  const [text, setText] = useState("");
  const deferred = useDeferredValue(text);
  const result = useMemo(() => compareText(deferred), [deferred]);
  const hasText = deferred.trim().length > 0;

  return (
    <section className="compare" aria-labelledby="compare-title">
      <header>
        <h2 id="compare-title">Now read yours against mine</h2>
        <p>
          Paste a job description or a project brief and see where it overlaps
          with my work. It runs in your browser, so your text never leaves this
          page.
        </p>
      </header>
      <div className="compare-desk">
        <div className="compare-in">
          <label htmlFor="advert">Your text</label>
          <textarea
            id="advert"
            value={text}
            maxLength={20000}
            spellCheck={false}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste it here"
          />
          <button
            type="button"
            onClick={() => setText(text ? "" : SAMPLE_ADVERT)}
          >
            {text ? "Clear the text" : "Try it with a sample advert"}
          </button>
        </div>
        <div className="compare-out">
          <h3>The reading</h3>
          {hasText ? (
            <>
              <p className="compare-text">
                {result.spans.map((span, i) =>
                  span.match ? (
                    <mark
                      // biome-ignore lint/suspicious/noArrayIndexKey: spans are positional
                      key={i}
                      data-verdict={span.match.verdict}
                      title={span.match.label}
                    >
                      {span.text}
                    </mark>
                  ) : (
                    span.text
                  ),
                )}
              </p>
              <div className="compare-lists" aria-live="polite">
                {COLUMNS.map(({ verdict, title, empty }) => (
                  <section key={verdict} data-verdict={verdict}>
                    <h4>{title}</h4>
                    <p>{result[verdict].join(", ") || empty}</p>
                  </section>
                ))}
              </div>
              <p className="compare-note">
                This matches words and phrases, so it will miss things.{" "}
                <Link href="/contact">Ask me about the gaps.</Link>
              </p>
            </>
          ) : (
            <p className="compare-empty">
              Matches, near matches and gaps will be marked here.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
