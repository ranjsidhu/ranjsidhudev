"use client";

import { useEffect, useState } from "react";
import { HEADLINES, LIGHTHOUSE_LINES } from "@/constants";
import { makeCv } from "@/lib/telly/cv";
import Goose, { INK } from "./Goose";
import { Keys, Picture } from "./Picture";
import { useTelly } from "./set";

const Suit = ({ colour, tie }: { colour: string; tie: string }) => (
  <>
    <path
      d="M-150 210Q-150 60-44 38L0 78L44 38Q150 60 150 210Z"
      fill={colour}
    />
    <path d="M-44 38L0 78L44 38L30 12Q0 34-30 12Z" fill="#fff" />
    <path d="M-12 78L12 78L20 150L0 174L-20 150Z" fill={tie} />
  </>
);

function News() {
  const { sound, still } = useTelly();
  const [headline, setHeadline] = useState(HEADLINES[0]);
  const [draft, setDraft] = useState("");
  const [said, setSaid] = useState(0);
  const words = headline.split(/\s+/);
  const reading = said < words.length;

  useEffect(() => {
    if (!reading) return;
    const timer = setTimeout(() => {
      sound.mutter();
      setSaid((n) => n + 1);
    }, 300);
    return () => clearTimeout(timer);
  });

  const read = (text: string) => {
    if (!text.trim()) return;
    setHeadline(text.trim());
    setSaid(0);
  };
  return (
    <>
      <Picture
        show="news"
        overlay={
          <div className="lower-third">
            <b>Breaking</b>
            <span>{words.slice(0, Math.max(1, said)).join(" ")}</span>
          </div>
        }
      >
        <rect width="800" height="600" fill="#2a1a6e" />
        <g
          className={still ? "" : "globe"}
          stroke="#6f5bd6"
          strokeWidth="5"
          fill="none"
        >
          <circle cx="590" cy="210" r="150" fill="#3a2791" />
          <ellipse cx="590" cy="210" rx="70" ry="150" />
          <path d="M440 210H740M458 140H722M458 280H722M590 60V360" />
        </g>
        <Goose
          x={300}
          y={360}
          scale={1.15}
          neck={190}
          hats={["tash"]}
          talking={reading}
        >
          <Suit colour="#d42a3c" tie="#ffc400" />
        </Goose>
        <path d="M0 450H800V600H0Z" fill="#170d42" />
        <path d="M0 450H800" stroke="#ffc400" strokeWidth="8" />
      </Picture>
      <Keys
        keys={HEADLINES.map((text) => ({
          label: text,
          press: () => read(text),
        }))}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            read(draft);
          }}
        >
          <label htmlFor="autocue">
            You&apos;re on autocue. It&apos;ll read anything.
          </label>
          <div>
            <input
              id="autocue"
              value={draft}
              maxLength={60}
              autoComplete="off"
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit">Read it</button>
          </div>
        </form>
      </Keys>
    </>
  );
}

function Shop() {
  const { sound } = useTelly();
  const [pulls, setPulls] = useState(0);
  const cv = makeCv(pulls);
  const sales = [
    "Need a CV? I'm a goose and I've got nine.",
    "Look at that! Straight out the machine!",
    "Not available in shops. Not available at all, actually.",
    "Sorry, I'm told it's for internal use only.",
    "Keep pulling. Nobody's stopping you.",
  ];
  return (
    <>
      <Picture show="shop" caption={sales[Math.min(pulls, 4)]}>
        <rect width="800" height="600" fill="#ff8fb8" />
        <g className="rays" fill="#ffb3cf">
          {Array.from({ length: 12 }, (_, i) => (
            <path
              // biome-ignore lint/suspicious/noArrayIndexKey: the rays never change
              key={i}
              d="M400 300L340-700H460Z"
              transform={`rotate(${i * 30} 400 300)`}
            />
          ))}
        </g>
        <Goose x={165} y={400} neck={200} hats={["wig"]} talking={pulls > 0}>
          <Suit colour="#7b2fd0" tie="#ff5a36" />
        </Goose>
        <path
          d="M0 520H800V600H0Z"
          fill="#7b2fd0"
          stroke={INK}
          strokeWidth="6"
        />
        <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
          <path
            d="M340 520V330Q340 300 370 300H700Q730 300 730 330V520Z"
            fill="#17b3a3"
          />
          <path d="M385 348H685V372H385Z" fill={INK} />
          <circle cx="420" cy="450" r="30" fill="#ffc400" />
          <circle cx="500" cy="450" r="16" fill="#ff5a36" />
          <circle cx="550" cy="450" r="16" fill="#fff" />
        </g>
        <text x="588" y="460" className="t" fontSize="26" fill="#fff">
          CV 3000
        </text>
        <g key={pulls} className="printed" stroke={INK} strokeWidth="5">
          <path d="M405 60H665V362H405Z" fill="#fff" />
          <g stroke="none" fill={INK} className="t">
            <text x="425" y="102" fontSize="32">
              {cv.name}
            </text>
            <text
              x="425"
              y="136"
              fontSize="22"
              fill="#7b2fd0"
              textLength={cv.role.length > 20 ? 220 : undefined}
            >
              {cv.role}
            </text>
            <text x="425" y="184" fontSize="20">
              Skills
            </text>
            <text x="425" y="212" fontSize="22" className="thin">
              {cv.skills[0]}
            </text>
            <text x="425" y="240" fontSize="22" className="thin">
              {cv.skills[1]}
            </text>
            <text x="425" y="284" fontSize="20">
              Referee
            </text>
            <text
              x="425"
              y="312"
              fontSize="20"
              className="thin"
              textLength={cv.referee.length > 22 ? 220 : undefined}
            >
              {cv.referee}
            </text>
          </g>
        </g>
        <g transform="rotate(-9 715 120)">
          <path
            d="M715 30l20 26 32-10 2 33 32 9-18 28 18 28-32 9-2 33-32-10-20 26-20-26-32 10-2-33-32-9 18-28-18-28 32-9 2-33 32 10z"
            fill="#ffc400"
            stroke={INK}
            strokeWidth="5"
          />
          <text
            x="715"
            y="112"
            fontSize="26"
            textAnchor="middle"
            className="t"
            fill={INK}
          >
            ONLY
          </text>
          <text
            x="715"
            y="142"
            fontSize="30"
            textAnchor="middle"
            className="t"
            fill={INK}
          >
            £0.00
          </text>
        </g>
      </Picture>
      <Keys
        keys={[
          {
            label: pulls ? "Another one!" : "Pull the lever",
            press: () => {
              setPulls((n) => n + 1);
              sound.ding();
            },
          },
        ]}
      />
    </>
  );
}

type Slot = "talking" | "danger" | "bleeped" | "leaked" | "early" | "done";

function Lighthouse() {
  const { sound, still } = useTelly();
  const [turn, setTurn] = useState(0);
  const [said, setSaid] = useState(0);
  const [state, setState] = useState<Slot>("talking");
  const [saves, setSaves] = useState(0);
  const [started, setStarted] = useState(false);
  const { line, week } = LIGHTHOUSE_LINES[turn];
  const words = line.split(" ");

  useEffect(() => {
    if (!started) return;
    const next = () => {
      if (turn + 1 < LIGHTHOUSE_LINES.length) {
        setTurn(turn + 1);
        setSaid(0);
        setState("talking");
      } else setState("done");
    };
    const step: Partial<Record<Slot, [number, () => void]>> = {
      talking: [
        230,
        () => {
          sound.mutter();
          if (said + 1 < words.length) setSaid(said + 1);
          else setState("danger");
        },
      ],
      danger: [still ? 4000 : 1500, () => setState("leaked")],
      early: [1700, () => setState("talking")],
      bleeped: [1900, next],
      leaked: [2600, next],
    };
    const [wait, then] = step[state] ?? [];
    if (!then) return;
    const timer = setTimeout(then, wait);
    return () => clearTimeout(timer);
  }, [started, state, said, turn, words.length, still, sound]);

  const press = () => {
    if (!started || state === "done") {
      setStarted(true);
      setTurn(0);
      setSaid(0);
      setSaves(0);
      setState("talking");
      return;
    }
    sound.bleep();
    if (state === "danger") {
      setSaves((n) => n + 1);
      setState("bleeped");
    } else if (state === "talking") setState("early");
  };

  const spoken = words.slice(0, said + 1).join(" ");
  const caption = !started
    ? "Bleep me just before I say what we were working on."
    : {
        talking: spoken,
        danger: `${line}…`,
        bleeped: `${line} [bleep]. Oh, very good.`,
        early: `You bleeped "${words[said].replace(/\W/g, "").toLowerCase()}". That one was fine.`,
        leaked: "",
        done:
          saves === LIGHTHOUSE_LINES.length
            ? "Twelve weeks and not one leak. You're hired."
            : `You caught ${saves} of ${LIGHTHOUSE_LINES.length}. The lawyers would like a word.`,
      }[state];
  const danger = started && state === "danger";
  return (
    <>
      <Picture
        show="lighthouse"
        caption={caption}
        overlay={
          state === "leaked" && (
            <div className="lost">
              <p>We seem to have lost the lighthouse.</p>
              <p>Lucky, that.</p>
            </div>
          )
        }
      >
        <rect width="800" height="600" fill="#0e2a4a" />
        <g
          className={still ? "" : "beam"}
          style={{ transformOrigin: "620px 150px" }}
        >
          <path d="M620 150L-300-60V260Z" fill="#ffe98a" opacity="0.4" />
        </g>
        <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
          <path d="M575 200H665L695 520H545Z" fill="#fff" />
          <path
            d="M568 275H673L680 345H562ZM556 415H685L692 485H549Z"
            fill="#e5263a"
          />
          <path d="M580 110H660V200H580Z" fill="#ffe98a" />
          <path d="M568 112L620 62L672 112Z" fill="#e5263a" />
          <path d="M556 200H684" strokeWidth="14" />
        </g>
        <path
          className={still ? "" : "waves"}
          d="M-160 500q40-34 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0 80 0V700H-160Z"
          fill="#1d6fa3"
          stroke={INK}
          strokeWidth="6"
        />
        <Goose
          x={250}
          y={430}
          scale={danger ? 1.35 : 1.1}
          neck={210}
          hats={["sou-wester"]}
          talking={started && state === "talking"}
          leaning={danger}
        >
          <path
            d="M-130 230Q-130 60-44 32Q0 60 44 32Q130 60 130 230Z"
            fill="#ffc400"
          />
          <path d="M0 48V220" />
        </Goose>
        {started && state === "bleeped" && (
          <g className="censor">
            <rect x="215" y="175" width="190" height="64" fill={INK} />
            <text
              x="310"
              y="220"
              fontSize="40"
              textAnchor="middle"
              fill="#fff"
              className="t"
            >
              BLEEP
            </text>
          </g>
        )}
        <g className="t">
          <rect x="34" y="34" width="112" height="46" fill="#e5263a" />
          <text x="90" y="68" fontSize="32" textAnchor="middle" fill="#fff">
            LIVE
          </text>
          <text x="164" y="68" fontSize="32" fill="#fff">
            Week {week} of 12
          </text>
        </g>
      </Picture>
      <Keys
        keys={[
          {
            label: !started
              ? "Go live"
              : state === "done"
                ? "Go again"
                : "BLEEP",
            press,
          },
        ]}
      />
    </>
  );
}

export { Lighthouse, News, Shop, Suit };
