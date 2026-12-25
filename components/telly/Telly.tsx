"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SHOWS } from "@/constants";
import { isFestive } from "@/lib/telly/music";
import { Sound } from "@/lib/telly/sound";
import type { ShowId } from "@/types";
import { Lighthouse, News, Shop } from "./ShowsEarly";
import { Choir, Closedown, Everybody, Parade, Quiz } from "./ShowsLate";
import { SetContext } from "./set";

const PROGRAMMES: Record<
  ShowId,
  (props: { restart: () => void }) => React.ReactNode
> = {
  news: News,
  shop: Shop,
  lighthouse: Lighthouse,
  everybody: Everybody,
  quiz: Quiz,
  parade: Parade,
  choir: Choir,
  closedown: Closedown,
};

/** The picture goes on every third change of channel, until someone hits it. */
const LOSES_PICTURE = 3;
const FIXES_ITSELF = 6000;

export default function Telly() {
  const [channel, setChannel] = useState(0);
  const [changes, setChanges] = useState(0);
  const [lost, setLost] = useState(false);
  const [whacks, setWhacks] = useState(0);
  const [loud, setLoud] = useState(false);
  const [still, setStill] = useState(false);
  const [festive, setFestive] = useState(false);
  const [sound] = useState(() => new Sound());
  const [pointer] = useState(() => ({ x: 400, y: 260 }));
  const { id } = SHOWS[channel];
  const Programme = PROGRAMMES[id];

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setFestive(isFestive(new Date()));
    return () => sound.turn(false);
  }, [sound]);

  const tune = useCallback(
    (to: number) => {
      const next = (to + SHOWS.length) % SHOWS.length;
      if (next === channel) return;
      sound.static();
      setChannel(next);
      setChanges(changes + 1);
      setLost(!still && (changes + 1) % LOSES_PICTURE === 0);
    },
    [channel, changes, sound, still],
  );

  useEffect(() => {
    if (!lost) return;
    const timer = setTimeout(() => setLost(false), FIXES_ITSELF);
    return () => clearTimeout(timer);
  }, [lost]);

  // The number keys change channel, as long as nobody's typing.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof Element &&
        event.target.closest("input, textarea, select");
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
      const digit = Number(event.key);
      if (digit >= 1 && digit <= SHOWS.length) tune(digit - 1);
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [tune]);

  const whack = () => {
    setWhacks(whacks + 1);
    setLost(false);
    sound.thud();
  };

  return (
    <section className="room" data-still={still} aria-label="Channel Ranj">
      <div className="intro">
        <h1>Channel Ranj</h1>
        <p>
          I&apos;m Ranj Sidhu, a tech lead at IBM. This is my career as an
          evening&apos;s telly. One goose plays everybody.
        </p>
      </div>
      <div className="telly">
        <svg className="aerial" viewBox="0 0 300 110" aria-hidden="true">
          <path d="M150 110L40 8M150 110L236 14" />
          <circle cx="40" cy="8" r="8" />
          <circle cx="236" cy="14" r="8" />
        </svg>
        <div
          className="casing"
          data-whacked={
            whacks > 0 && !still ? (whacks % 2 ? "odd" : "even") : undefined
          }
          data-festive={festive}
        >
          <SetContext value={{ sound, pointer, still, whacks }}>
            <div className="tube" data-lost={lost}>
              <Programme key={id} restart={() => tune(0)} />
              <div
                className="snow"
                key={`snow-${changes}`}
                aria-hidden="true"
              />
              <div className="glass" aria-hidden="true" />
              {lost && (
                <p className="lost-hint" role="status">
                  Picture&apos;s gone. Whack it!
                </p>
              )}
            </div>
          </SetContext>
          <div className="knobs">
            <button type="button" onClick={() => tune(channel - 1)}>
              <span aria-hidden="true">−</span>
              <span className="sr-only">Channel down</span>
            </button>
            <output aria-label="Channel">{channel + 1}</output>
            <button type="button" onClick={() => tune(channel + 1)}>
              <span aria-hidden="true">+</span>
              <span className="sr-only">Channel up</span>
            </button>
            <button className="whack" type="button" onClick={whack}>
              Whack it
            </button>
            <button
              type="button"
              className="switch"
              aria-pressed={loud}
              onClick={() => {
                sound.turn(!loud);
                setLoud(!loud);
              }}
            >
              {loud ? "Sound on" : "Sound off"}
            </button>
            <button
              type="button"
              className="switch"
              aria-pressed={still}
              onClick={() => {
                setStill(!still);
                setLost(false);
              }}
            >
              {still ? "Start moving" : "Stop moving"}
            </button>
          </div>
        </div>
      </div>
      <ol className="guide">
        {SHOWS.map(({ id: show, name, dates, text, job }, i) => (
          <li key={show} data-on={i === channel}>
            <button
              type="button"
              aria-current={i === channel}
              onClick={() => tune(i)}
            >
              <b>{i + 1}</b>
              <span>{name}</span>
              <small>{dates}</small>
            </button>
            {i === channel && (
              <div>
                <p>{text}</p>
                {job && <Link href={`#${job}`}>Read the full story</Link>}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
