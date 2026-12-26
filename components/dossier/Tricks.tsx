"use client";

import { useEffect, useRef, useState } from "react";
import { CIPHER_START, FORGERY, ORIGINAL } from "@/constants";
import { shift } from "@/lib/dossier/cipher";
import { check } from "@/lib/dossier/forgery";
import Line from "./Line";
import { useStill } from "./still";

const MESSAGE = ["IT WENT", "NATIONWIDE"];

/** Turn the dial until the letters make sense. */
function Cipher() {
  const [dial, setDial] = useState(0);
  const turned = CIPHER_START + dial;
  const cracked = turned % 26 === 0;
  return (
    <div className="cipher" data-cracked={cracked}>
      <p className="huge" aria-hidden={!cracked}>
        {MESSAGE.map((line) => (
          <Line key={line} as={line} squeeze>
            {shift(line, turned)}
          </Line>
        ))}
      </p>
      <div className="dial">
        <label htmlFor="dial">
          {cracked ? "Cracked it." : "This part's in code. Turn the dial."}
        </label>
        <input
          id="dial"
          type="range"
          min="0"
          max="25"
          value={dial}
          aria-valuetext={cracked ? "Cracked" : `${dial}, still in code`}
          onChange={(event) => setDial(Number(event.target.value))}
        />
        <button
          type="button"
          onClick={() => setDial(cracked ? 0 : 26 - CIPHER_START)}
        >
          {cracked ? "Scramble it again" : "Crack it for me"}
        </button>
      </div>
    </div>
  );
}

const DOUBLE_LIFE = ["IBM BY DAY", "EXETER BY NIGHT", "FIRST CLASS"];

/** Written in invisible ink, so it only shows where the torch is. */
function Torch() {
  const still = useStill();
  const [lights, setLights] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  const lit = lights || still;

  useEffect(() => {
    const box = room.current;
    if (!box || lit) return;
    let touched = Number.NEGATIVE_INFINITY;
    const aim = (x: number, y: number) => {
      box.style.setProperty("--x", `${x}px`);
      box.style.setProperty("--y", `${y}px`);
    };
    const follow = (event: PointerEvent) => {
      const { left, top } = box.getBoundingClientRect();
      touched = performance.now();
      aim(event.clientX - left, event.clientY - top);
    };
    box.addEventListener("pointermove", follow);
    box.addEventListener("pointerdown", follow);
    // Left alone, it has a look round by itself.
    let id = 0;
    const wander = (now: number) => {
      if (now - touched > 2500) {
        const { clientWidth: w, clientHeight: h } = box;
        const t = now / 1000;
        aim(
          w * (0.5 + 0.42 * Math.sin(t * 0.7)),
          h * (0.45 + 0.34 * Math.sin(t * 0.43 + 1)),
        );
      }
      id = requestAnimationFrame(wander);
    };
    const watch =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(id);
            if (entry.isIntersecting) id = requestAnimationFrame(wander);
          });
    watch?.observe(box);
    return () => {
      watch?.disconnect();
      cancelAnimationFrame(id);
      box.removeEventListener("pointermove", follow);
      box.removeEventListener("pointerdown", follow);
    };
  }, [lit]);

  return (
    <div className="torch" ref={room} data-lit={lit}>
      <div className="torch-ink">
        <p className="huge">
          {DOUBLE_LIFE.map((line) => (
            <Line key={line}>{line}</Line>
          ))}
        </p>
      </div>
      {!still && (
        <button type="button" onClick={() => setLights(!lights)}>
          {lights ? "Turn the lights off" : "Turn the lights on"}
        </button>
      )}
    </div>
  );
}

const verdict = (score: number, counted: number) => {
  if (counted < 3) return "Keep going. That's not enough to go on.";
  if (score >= 0.6) return "Caught. Those are my words.";
  if (score > 0.2) return "Suspicious. Change a few more.";
  return "Clean, as far as the words go.";
};

/** Try to copy the original. Any word that's been lifted gets redacted. */
function Forgery() {
  const [attempt, setAttempt] = useState(FORGERY);
  const { words, score, counted } = check(ORIGINAL, attempt);
  const percent = Math.round(score * 100);
  return (
    <div className="forgery">
      <p className="original">{ORIGINAL}.</p>
      <label htmlFor="forgery">
        Now say it your way, without getting caught. Whatever you copy gets
        redacted.
      </label>
      <textarea
        id="forgery"
        rows={2}
        maxLength={110}
        spellCheck={false}
        value={attempt}
        onChange={(event) => setAttempt(event.target.value)}
      />
      <p className="attempt" aria-hidden="true">
        {words.map(({ text, copied }, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a word is its place
            key={i}
            data-copied={copied}
          >
            {text}{" "}
          </span>
        ))}
      </p>
      <p className="verdict" role="status">
        <b>{percent}% copied.</b> {verdict(score, counted)}
      </p>
    </div>
  );
}

export { Cipher, Forgery, Torch };
