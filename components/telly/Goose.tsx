"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { useFrame, useTelly } from "./set";

const INK = "#1c1330";

type Hat =
  | "beret"
  | "hardhat"
  | "cap"
  | "goggles"
  | "mortarboard"
  | "crown"
  | "headset"
  | "sou-wester"
  | "wig"
  | "tash"
  | "shades"
  | "trilby";

/** Drawn round the top of the head, which is at 0, -30. */
const HATS: Record<Hat, ReactNode> = {
  beret: (
    <>
      <path d="M-48-28Q-58-66-6-68Q46-68 34-30Q-8-42-48-28Z" fill="#e5263a" />
      <path d="M-8-68l4-14" />
    </>
  ),
  hardhat: (
    <>
      <path d="M-38-26Q-38-74 0-74Q38-74 38-26Z" fill="#ffc400" />
      <path d="M-46-26H56" strokeWidth="11" />
      <path d="M-6-74V-32M10-73V-32" />
    </>
  ),
  cap: (
    <>
      <path d="M-38-24Q-38-68 0-68Q36-68 36-26Z" fill="#1f8f4e" />
      <path d="M8-26Q50-38 76-22Q50-14 8-26Z" fill="#14703a" />
    </>
  ),
  goggles: (
    <>
      <path d="M-38-12L46-16" strokeWidth="12" />
      <circle cx="14" cy="-9" r="21" fill="#8fe3ff" fillOpacity="0.75" />
    </>
  ),
  mortarboard: (
    <>
      <path d="M-30-24V-46H30V-26Q0-38-30-24Z" fill="#2b2350" />
      <path d="M-62-52L0-78L62-52L0-30Z" fill="#2b2350" />
      <path d="M0-54L-46-44V-14" stroke="#ffc400" />
    </>
  ),
  crown: (
    <path
      d="M-36-24L-42-70L-22-50L-8-78L8-50L28-74L34-26Q0-38-36-24Z"
      fill="#b04df0"
    />
  ),
  headset: (
    <>
      <path d="M-28-6Q-34-52 4-46" strokeWidth="8" />
      <circle cx="-22" cy="4" r="14" fill="#e5263a" />
      <path d="M-14 14Q8 40 44 32" />
    </>
  ),
  "sou-wester": (
    <path
      d="M-72-2Q-40-22-36-32Q-34-70 2-70Q36-70 40-32Q52-26 60-20Q0-40-72-2Z"
      fill="#ffc400"
    />
  ),
  wig: (
    <path
      d="M38-26Q46-66 6-70Q-22-92-44-62Q-78-54-62-18Q-78 14-54 38Q-26 38-32 8Q-34-22-6-28Q18-20 38-26Z"
      fill="#b3471d"
    />
  ),
  tash: (
    <path
      d="M44 16Q28 6 22 22Q12 40-2 28Q8 46 28 38Q40 34 46 26Q56 40 74 32Q62 30 62 20Q56 6 44 16Z"
      fill="#5b2b14"
    />
  ),
  shades: (
    <>
      <path d="M-34-8L52-14" strokeWidth="7" />
      <path d="M-6-14L40-16Q40 12 18 12Q-4 12-6-14Z" fill={INK} />
    </>
  ),
  trilby: (
    <>
      <path d="M-34-28L-28-66Q0-82 28-68L34-30Z" fill="#7a6a58" />
      <path d="M-34-34L33-38" strokeWidth="12" />
      <path d="M-58-22Q0-40 62-26" strokeWidth="9" />
    </>
  ),
};

type GooseProps = {
  x: number;
  y: number;
  scale?: number;
  /** Faces left. */
  flip?: boolean;
  neck?: number;
  hats?: Hat[];
  talking?: boolean;
  /** 0 to 1 while it's singing: how far to stretch for the note. */
  note?: number;
  /** Leans in, about to say something it shouldn't. */
  leaning?: boolean;
  tint?: string;
  children?: ReactNode;
};

/** The entire cast. Poke it and it honks. */
export default function Goose({
  x,
  y,
  scale = 1,
  flip = false,
  neck = 200,
  hats = [],
  talking = false,
  note,
  leaning = false,
  tint = "#fff",
  children,
}: GooseProps) {
  const { sound, pointer, still, whacks } = useTelly();
  const root = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const jaw = useRef<SVGGElement>(null);
  const eye = useRef<SVGGElement>(null);
  const outline = useRef<SVGPathElement>(null);
  const fill = useRef<SVGPathElement>(null);
  const shout = useRef<SVGTextElement>(null);
  const body = useRef({ x: 0, y: -neck, vx: 0, vy: 0, jaw: 0, honk: 0 });

  useEffect(() => {
    const target = root.current;
    const poke = () => {
      body.current.honk = 0.55;
      body.current.vy -= 900;
      sound.honk();
    };
    target?.addEventListener("pointerdown", poke);
    return () => target?.removeEventListener("pointerdown", poke);
  }, [sound]);

  useEffect(() => {
    if (!whacks) return;
    body.current.honk = 0.4;
    body.current.vx += (Math.random() - 0.5) * 2600;
    body.current.vy += 1100;
  }, [whacks]);

  useFrame(still, (dt, time) => {
    const b = body.current;
    const side = flip ? -1 : 1;
    const lookX = Math.max(-1, Math.min(1, ((pointer.x - x) * side) / 380));
    const lookY = Math.max(-1, Math.min(1, (pointer.y - y + neck) / 300));
    const idle = still ? 0 : Math.sin(time * 1.7 + x) * 5;
    const chatter = talking && !still ? Math.sin(time * 19 + x) : 0;
    const tx = 12 + lookX * 34 + (leaning ? 55 : 0);
    const ty =
      -neck + lookY * 26 + idle + chatter * 6 - (note ?? 0) * neck * 0.55;
    if (still) {
      b.x = tx;
      b.y = ty;
    } else {
      b.vx += ((tx - b.x) * 130 - b.vx * 11) * dt;
      b.vy += ((ty - b.y) * 130 - b.vy * 11) * dt;
      b.x += b.vx * dt;
      b.y = Math.min(-60, b.y + b.vy * dt);
    }
    b.honk = Math.max(0, b.honk - dt);
    const open =
      b.honk > 0 || note !== undefined
        ? 1
        : talking
          ? still
            ? 0.5
            : 0.45 + chatter * 0.45
          : 0;
    b.jaw += (open - b.jaw) * (still ? 1 : Math.min(1, dt * 26));

    const line = `M0 40C-16 ${b.y * 0.15} -58 ${b.y * 0.42} ${b.x * 0.5 - 26} ${b.y * 0.68}S${b.x - 14} ${b.y + 34} ${b.x} ${b.y}`;
    outline.current?.setAttribute("d", line);
    fill.current?.setAttribute("d", line);
    const tilt = lookY * 12 + b.vx * 0.012 - (note ?? 0) * 26;
    head.current?.setAttribute(
      "transform",
      `translate(${b.x} ${b.y}) rotate(${tilt})`,
    );
    jaw.current?.setAttribute("transform", `rotate(${b.jaw * 32} 28 12)`);
    eye.current?.setAttribute(
      "transform",
      `translate(${lookX * 3} ${lookY * 3})`,
    );
    if (shout.current) shout.current.style.opacity = b.honk > 0 ? "1" : "0";
  });

  return (
    <g
      ref={root}
      className="goose"
      transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}
      stroke={INK}
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <path ref={outline} strokeWidth="58" />
      <path ref={fill} stroke={tint} strokeWidth="48" />
      {children}
      <g ref={head}>
        <g ref={jaw}>
          <path d="M26 10Q58 12 78 14Q64 30 28 26Z" fill="#e8730c" />
          <path d="M40 12l4 6l5-5l4 5l5-4" stroke="#fff" strokeWidth="3" />
        </g>
        <path
          d="M-34 4Q-38-36 2-36Q36-36 38-4Q38 30 2 32Q-32 34-34 4Z"
          fill={tint}
        />
        <path
          d="M30-12Q62-10 88 8Q90 16 80 16Q52 16 28 14Q36 0 30-12Z"
          fill="#ff9a1f"
        />
        <path d="M56-1l7 2" strokeWidth="4" />
        <circle cx="13" cy="-9" r="11" fill="#fff" strokeWidth="4" />
        <g ref={eye}>
          <circle cx="15" cy="-9" r="5.5" fill={INK} stroke="none" />
        </g>
        <path d="M-2-24L25-18" strokeWidth="6" />
        {hats.map((hat) => (
          <g key={hat}>{HATS[hat]}</g>
        ))}
        <text
          ref={shout}
          className="honk"
          transform={`translate(${flip ? 40 : 70} -50) scale(${flip ? -1 : 1} 1) rotate(-10)`}
          textAnchor={flip ? "end" : "start"}
          style={{ opacity: 0 }}
        >
          HONK
        </text>
      </g>
    </g>
  );
}

export type { Hat };
export { INK };
