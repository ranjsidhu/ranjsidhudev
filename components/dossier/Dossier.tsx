"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AGENTS, CAREER, OPERATIONS } from "@/constants";
import useGlide from "@/hooks/useGlide";
import Bar from "./Bar";
import Decode from "./Decode";
import Line from "./Line";
import RecordWall, { RECORD } from "./Record";
import Scan from "./Scan";
import { StillContext } from "./still";
import { Cipher, Forgery, Torch } from "./Tricks";

const SLATS = Array.from({ length: 12 }, (_, i) => i);

/** The whole screen gets redacted, and there's one thing left to do. */
function Burnt({ undo }: { undo: () => void }) {
  const way = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    way.current?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") undo();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [undo]);
  return (
    <div className="burnt" role="dialog" aria-modal="true" aria-label="Burnt">
      {SLATS.map((i) => (
        <span
          key={i}
          className="slat"
          style={{ animationDelay: `${((i * 5) % 12) * 55}ms` }}
        />
      ))}
      <div className="burnt-words">
        <p className="huge">
          <Line>YOU NEVER</Line>
          <Line>SAW THIS</Line>
        </p>
        <p>
          <Link href="/contact" ref={way}>
            Get in touch
          </Link>
          <button type="button" onClick={undo}>
            Put it all back
          </button>
        </p>
      </div>
    </div>
  );
}

/** One job: a codename across the whole screen, then what really happened. */
function Mission({
  number,
  children,
  trick,
}: {
  number: number;
  children: React.ReactNode;
  trick?: React.ReactNode;
}) {
  const { id, open, covered, dates, job } = OPERATIONS[number];
  const name = `${open}${id === "copycat" ? "" : " "}${covered}`;
  return (
    <section className="mission" id={id} data-target={number + 1} data-stop>
      <h2 className="huge" aria-label={`Operation ${name.toLowerCase()}`}>
        <Line as={name}>
          <Decode>{open}</Decode>
          {id !== "copycat" && " "}
          <Bar>{covered}</Bar>
        </Line>
      </h2>
      <div className="mission-body">
        <div className="brief">
          <p className="dates">{dates}</p>
          {children}
          <a href={`#${job}`}>Read the full file</a>
        </div>
        {trick}
      </div>
    </section>
  );
}

export default function Dossier() {
  const [still, setStill] = useState(false);
  const [burnt, setBurnt] = useState(false);
  const [target, setTarget] = useState(0);
  const [seen, setSeen] = useState(false);
  const [file, setFile] = useState(0);
  const [spot, setSpot] = useState(0);
  const [undo] = useState(() => () => setBurnt(false));
  const page = useRef<HTMLDivElement>(null);

  useGlide();

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Whatever's across the middle of the screen is what's being watched.
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target: section } of entries)
          if (isIntersecting && section instanceof HTMLElement)
            setTarget(Number(section.dataset.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const section of page.current?.querySelectorAll("[data-target]") ?? [])
      watch.observe(section);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (target === RECORD) setSeen(true);
  }, [target]);

  const reading = target === RECORD && !burnt;
  const watching = reading
    ? OPERATIONS.findIndex(({ job }) => job === CAREER[file].id) + 1
    : target;

  return (
    <StillContext value={still}>
      <div className="dossier" data-still={still} ref={page}>
        <Scan
          target={burnt ? OPERATIONS.length + 1 : watching}
          spot={reading ? spot : null}
          still={still}
        />
        <nav className="select" aria-label="Operations" data-away={reading}>
          <ol>
            {OPERATIONS.map(({ id, open, covered }, i) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={target === i + 1}>
                  {id === "copycat" ? open + covered : `${open} ${covered}`}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <section className="mission opening" data-target="0" data-stop>
          <h1 className="huge" aria-label="Ranj Sidhu">
            <Line as="RANJ SIDHU">
              <Decode>RANJ</Decode> <Bar>SIDHU</Bar>
            </Line>
          </h1>
          <div className="mission-body">
            <div className="brief">
              <p className="lede">
                Tech lead at IBM, working on AI for the public sector. Four
                years, six operations, SC cleared.
              </p>
              <p>
                I can&apos;t tell you everything. Rip off the bars and see how
                far you get.
              </p>
              <p className="starts">
                <a className="button" href={`#${OPERATIONS[0].id}`}>
                  Start the briefing
                </a>
                <a href="#record">Skip to the plain version</a>
              </p>
            </div>
          </div>
        </section>

        <Mission number={0}>
          <p>
            Recruited by IBM as a degree apprentice, straight out of{" "}
            <Bar>sixth form</Bar>. My first assignment was a tool that generates{" "}
            <Bar>CVs</Bar>, for internal use.
          </p>
        </Mission>

        <Mission number={1}>
          <p>
            A Generative AI Lighthouse. We had 12 weeks a time to show a public
            sector client what AI could improve.
          </p>
          <p>
            We looked at <Bar layers={3}>nosy, aren&apos;t you</Bar>, and at{" "}
            <Bar stuck>not telling you</Bar>.
          </p>
        </Mission>

        <Mission number={2} trick={<Cipher />}>
          <p>
            A generative AI chatbot. I went in at the very start, as a junior
            developer. From December 2024 I worked <Bar>alone</Bar>.
          </p>
          <p>
            It was the first successful public sector implementation of
            generative AI for internal use. I came out a senior software
            engineer.
          </p>
        </Mission>

        <Mission number={3} trick={<Torch />}>
          <p>
            Nearly all of it happened while I was also doing{" "}
            <Bar>a whole degree</Bar>. I graduated with a first in Digital and
            Technology Solutions. The rest is in invisible ink.
          </p>
        </Mission>

        <Mission number={4} trick={<Forgery />}>
          <p>
            A platform that catches plagiarism. I joined as a senior software
            engineer and built out the microservices, most of them in{" "}
            <Bar>Python</Bar>.
          </p>
          <p>
            The check here is a small lexical one, running as you type. The real
            thing does semantic and discrepancy analysis too, so new words alone
            won&apos;t save you.
          </p>
        </Mission>

        <Mission
          number={5}
          trick={
            <ul className="agents">
              {AGENTS.map(({ name, cover }) => (
                <li key={name}>
                  <Bar>{name}</Bar>
                  <span>{cover}</span>
                </li>
              ))}
            </ul>
          }
        >
          <p>
            I don&apos;t work alone any more. I&apos;m the tech lead, across
            development, QA, DevOps and data science: part hands-on, part
            management, and mostly making sure nobody&apos;s stuck.
          </p>
        </Mission>

        <RecordWall open={file} seen={seen} onOpen={setFile} onSpot={setSpot} />

        <section className="mission ending" data-target="7" data-stop>
          <h2 className="huge">
            <Line as="BURN AFTER">
              <Decode>BURN AFTER</Decode>
            </Line>
            <Line as="READING">
              <Decode>READING</Decode>
            </Line>
          </h2>
          <div className="mission-body">
            <button
              type="button"
              className="burn"
              onClick={() => setBurnt(true)}
            >
              Burn it
            </button>
          </div>
        </section>
        {burnt && <Burnt undo={undo} />}
      </div>
    </StillContext>
  );
}
