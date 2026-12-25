"use client";

import Link from "next/link";
import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from "react";
import { answer, CATCHES, FOODS, QUESTIONS } from "@/constants";
import { useWorld } from "@/hooks/useWorld";
import type { Beat } from "@/lib/beast/world";
import type { Food, FoodId } from "@/types";

/** Further than this and a press is a drag. */
const DRAG_PX = 6;

const Art = ({ art }: Pick<Food, "art">) => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    {art.map(([d, fill]) => (
      <path key={d} d={d} fill={fill} />
    ))}
  </svg>
);

export default function Beast() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const den = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLParagraphElement>(null);
  const drag = useRef({ x: 0, y: 0, held: false, moved: false });
  const [chapter, setChapter] = useState<FoodId | null>(null);
  const [eaten, setEaten] = useState<FoodId[]>([]);
  const [asleep, setAsleep] = useState(false);
  const [speech, setSpeech] = useState({ text: "Feed me.", twin: false });
  const [status, setStatus] = useState("");
  const [question, setQuestion] = useState("");

  const say = (text: string, twin = false) => setSpeech({ text, twin });

  const onBeat = (beat: Beat) => {
    if (beat.type === "swallowed") {
      const food = FOODS.find(({ id }) => id === beat.id);
      setChapter(beat.id);
      setEaten((before) => [...new Set([...before, beat.id])]);
      setStatus("");
      if (food) say(food.says);
    }
    if (beat.type === "caught") {
      const caught = CATCHES[beat.times - 1];
      if (!caught) return;
      setStatus(caught.check);
      if (beat.times < CATCHES.length) say(caught.excuse, true);
      else say("Mmm. Derivative.");
    }
    if (beat.type === "blocked") setStatus(`${beat.name} is blocked.`);
    if (beat.type === "unblocked")
      setStatus(
        `${beat.times} ${beat.times === 1 ? "person" : "people"} unblocked.`,
      );
  };

  const world = useWorld({ stage, canvas, den, bubble }, asleep, onBeat);

  /** A point on the page, measured from the corner of the stage. */
  const onStage = (x: number, y: number) => {
    const box = stage.current?.getBoundingClientRect();
    return { x: x - (box?.left ?? 0), y: y - (box?.top ?? 0) };
  };

  const feed = (id: FoodId, x: number, y: number) => {
    setAsleep(false);
    world.current?.feed(id, onStage(x, y));
  };

  const choose = (food: Food, button: HTMLElement) => {
    if (eaten.includes(food.id)) {
      setAsleep(false);
      setChapter(food.id);
      setStatus("");
      say(food.says);
      world.current?.revisit(food.id);
      return;
    }
    const { left, top, width, height } = button.getBoundingClientRect();
    feed(food.id, left + width / 2, top + height / 2);
  };

  const dragFood = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const from = drag.current;
    if (!from.held) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (!from.moved && Math.hypot(dx, dy) < DRAG_PX) return;
    from.moved = true;
    e.currentTarget.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    if (world.current) world.current.bait = onStage(e.clientX, e.clientY);
  };

  const dropFood = (e: ReactPointerEvent<HTMLButtonElement>, id: FoodId) => {
    e.currentTarget.style.transform = "";
    drag.current.held = false;
    const live = world.current;
    if (!live) return;
    live.bait = null;
    if (
      e.type === "pointerup" &&
      drag.current.moved &&
      live.canReach(onStage(e.clientX, e.clientY))
    )
      feed(id, e.clientX, e.clientY);
  };

  const ask = (text: string) => {
    if (!text.trim()) return;
    setAsleep(false);
    say(answer(text));
    if (world.current) world.current.star.open.speed += 12;
    setQuestion("");
  };

  const food = FOODS.find(({ id }) => id === chapter);
  const full = eaten.length === FOODS.length;

  return (
    <section
      ref={stage}
      className="stage"
      aria-label="My career, as an animal you can feed"
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label="A big orange furry creature"
        onPointerDown={(e) => {
          if (asleep) setAsleep(false);
          world.current?.poke(onStage(e.clientX, e.clientY));
        }}
      />
      <div ref={den} className="den" aria-hidden="true" />

      <div className="panel" aria-live="polite">
        {food ? (
          <>
            <h2>{food.title}</h2>
            <p className="panel-dates">{food.dates}</p>
            <p>{food.text}</p>
            {status && <p className="panel-status">{status}</p>}
            {food.action && (
              <button
                type="button"
                className="button"
                onClick={() => world.current?.act()}
              >
                {food.action}
              </button>
            )}
            {food.id === "chat" && (
              <form
                className="ask"
                onSubmit={(e: FormEvent) => {
                  e.preventDefault();
                  ask(question);
                }}
              >
                <label htmlFor="ask">Ask it something</label>
                <div>
                  <input
                    id="ask"
                    value={question}
                    maxLength={140}
                    autoComplete="off"
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                  <button type="submit" className="button">
                    Ask
                  </button>
                </div>
                <ul>
                  {QUESTIONS.map((text) => (
                    <li key={text}>
                      <button type="button" onClick={() => ask(text)}>
                        {text}
                      </button>
                    </li>
                  ))}
                </ul>
              </form>
            )}
            {full && (
              <p className="panel-full">
                That&apos;s everything, and it&apos;s fully grown. I still have
                room for more. <Link href="/contact">Get in touch</Link>
              </p>
            )}
          </>
        ) : (
          <>
            <h1>This is my career. It&apos;s hungry.</h1>
            <p>
              I&apos;m Ranj Sidhu, a tech lead at IBM building AI for the public
              sector, and I&apos;ve been raising this since 2022. Drag something
              into its mouth, or tap it, and see what grows.
            </p>
            <p>
              <a href="#record">I&apos;d rather just read about it</a>
            </p>
          </>
        )}
      </div>

      <p
        ref={bubble}
        className="bubble"
        data-speaker={speech.twin ? "twin" : "star"}
      >
        {asleep ? "Zzz" : speech.text}
      </p>

      <div className="shelf">
        <ul aria-label="Things to feed it">
          {FOODS.map((item) => {
            const gone = eaten.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-eaten={gone}
                  aria-current={chapter === item.id ? "true" : undefined}
                  onPointerDown={(e) => {
                    drag.current = {
                      x: e.clientX,
                      y: e.clientY,
                      held: true,
                      moved: false,
                    };
                    if (!gone) e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={gone ? undefined : dragFood}
                  onPointerUp={(e) => dropFood(e, item.id)}
                  onPointerCancel={(e) => dropFood(e, item.id)}
                  onClick={(e) => {
                    // A mouse drag ends in a click too. Keyboards never drag.
                    if (e.detail && drag.current.moved) return;
                    choose(item, e.currentTarget);
                  }}
                >
                  <Art art={item.art} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="sleep"
          aria-pressed={asleep}
          onClick={() => setAsleep(!asleep)}
        >
          {asleep ? "Wake it up" : "Let it sleep"}
        </button>
      </div>
    </section>
  );
}
