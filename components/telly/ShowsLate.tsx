"use client";

import { useEffect, useState } from "react";
import { CHOIR, HATS, PARADE, QUIZ, SHOUTS, STATEMENT } from "@/constants";
import { type Note, pitch, songFor } from "@/lib/telly/music";
import Goose, { type Hat, INK } from "./Goose";
import { Keys, Picture } from "./Picture";
import { Suit } from "./ShowsEarly";
import { useFrame, useTelly } from "./set";

const KEY_FILLS = ["#e5263a", "#1f9d55", "#ffc400", "#2f7bff"];
const NATION = Array.from({ length: SHOUTS.length }, (_, i) => i);

function Everybody() {
  const { sound, still } = useTelly();
  const [round, setRound] = useState(-1);
  const [hat, setHat] = useState<number | null>(null);
  const [done, setDone] = useState<"right" | "wrong" | "slow" | null>(null);
  const playing = round >= 0 && round < SHOUTS.length;
  const won = round >= SHOUTS.length;
  const job = SHOUTS[Math.max(0, Math.min(round, SHOUTS.length - 1))];
  const patience = Math.max(2200, 5500 - round * 380);

  useEffect(() => {
    if (!playing) return;
    if (done === "right") {
      const timer = setTimeout(() => {
        setRound(round + 1);
        setDone(null);
      }, 750);
      return () => clearTimeout(timer);
    }
    if (still || done === "slow") return;
    const timer = setTimeout(() => {
      sound.buzz();
      setDone("slow");
    }, patience);
    return () => clearTimeout(timer);
  }, [playing, done, round, patience, still, sound]);

  const wear = (i: number) => {
    if (!playing || done === "right") return;
    setHat(i);
    if (i === job.hat) {
      sound.ding();
      setDone("right");
    } else {
      sound.honk();
      setDone("wrong");
    }
  };
  const start = () => {
    setRound(0);
    setHat(null);
    setDone(null);
  };
  const lit = won
    ? SHOUTS.length
    : Math.max(0, round) + (done === "right" ? 1 : 0);
  const caption = won
    ? "It's nationwide! Take a bow, everybody. All one of you."
    : !playing
      ? "There's a whole team in this office. It's me. Get my hats."
      : done === "right"
        ? "On it."
        : done === "wrong"
          ? `Wrong hat! "${job.shout}"`
          : done === "slow"
            ? `They're still waiting! "${job.shout}"`
            : `"${job.shout}"`;
  return (
    <>
      <Picture show="everybody" caption={caption}>
        <rect width="800" height="600" fill="#ff9d3c" />
        <path
          d="M0 70H800V250H0Z"
          fill="#29205c"
          stroke={INK}
          strokeWidth="6"
        />
        {NATION.map((i) => (
          <g
            key={i}
            transform={`translate(${18 + i * 77} ${150 - (i % 3) * 14})`}
            stroke={INK}
            strokeWidth="5"
            strokeLinejoin="round"
          >
            <path
              d="M0 110V34L35 0L70 34V110Z"
              fill={i % 2 ? "#b86bd8" : "#e0607a"}
            />
            <path d="M52 16V-24M40-20H64M44-10H60" fill="none" />
            <rect
              className={i < lit ? "window-lit" : ""}
              x="17"
              y="46"
              width="36"
              height="32"
              fill={i < lit ? "#fff27a" : "#3a2f6e"}
            />
          </g>
        ))}
        <path
          d="M0 250H800V268H0Z"
          fill="#7a3b12"
          stroke={INK}
          strokeWidth="5"
        />
        <path d="M400 70V250" stroke="#7a3b12" strokeWidth="14" />
        <Goose
          x={330}
          y={440}
          scale={1.05}
          neck={170}
          hats={hat === null ? [] : [HATS[hat].hat as Hat]}
          talking={done === "right" || won}
        >
          <Suit colour="#2f7bff" tie="#e5263a" />
        </Goose>
        <path
          d="M0 500H800V600H0Z"
          fill="#7a3b12"
          stroke={INK}
          strokeWidth="6"
        />
        <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
          <path d="M500 500V378H690V500Z" fill="#d9d4ea" />
          <path d="M516 394H674V484H516Z" fill="#17b3a3" />
          <path d="M534 410H620V434H534Z" fill="#fff" />
          <path d="M572 446H656V470H572Z" fill="#ffc400" />
        </g>
        {playing && done === null && !still && (
          <rect
            key={round}
            className="patience"
            style={{ animationDuration: `${patience}ms` }}
            y="0"
            width="800"
            height="18"
            fill="#e5263a"
          />
        )}
        {won && <Confetti />}
      </Picture>
      <Keys
        keys={
          playing
            ? HATS.map(({ job: label }, i) => ({ label, press: () => wear(i) }))
            : [
                {
                  label: won ? "Do it all again" : "Start the day",
                  press: start,
                },
              ]
        }
      />
    </>
  );
}

const Confetti = () => (
  <g className="confetti">
    {Array.from({ length: 40 }, (_, i) => (
      <rect
        // biome-ignore lint/suspicious/noArrayIndexKey: the pieces never change
        key={i}
        x={(i * 197) % 800}
        y={(i * 83) % 420}
        width="16"
        height="10"
        fill={KEY_FILLS[i % 4]}
        transform={`rotate(${i * 37} ${(i * 197) % 800} ${(i * 83) % 420})`}
        style={{ animationDelay: `${(i % 9) * 0.07}s` }}
      />
    ))}
  </g>
);

const GRADES = [
  "Zero. You've been sent back to the pond.",
  "One. There's a participation feather in the post.",
  "Two. A solid 2:2, or as geese say, a honk.",
  "Three. A 2:1. Very respectable.",
  "Four out of four. A first! Same as me.",
];

function Quiz() {
  const { sound } = useTelly();
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const over = turn >= QUIZ.length;
  const { question, answers, right } = QUIZ[Math.min(turn, QUIZ.length - 1)];

  useEffect(() => {
    if (picked === null) return;
    const timer = setTimeout(() => {
      setPicked(null);
      setTurn((n) => n + 1);
    }, 1900);
    return () => clearTimeout(timer);
  }, [picked]);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === right) {
      sound.ding();
      setScore((n) => n + 1);
    } else sound.buzz();
  };
  return (
    <>
      <Picture
        show="quiz"
        caption={
          over
            ? GRADES[score]
            : picked === null
              ? question
              : picked === right
                ? "Correct!"
                : `No. It's "${answers[right]}".`
        }
      >
        <rect width="800" height="600" fill="#0d6b62" />
        <path d="M0 0H400V600H0Z" fill="#118577" />
        <Goose
          x={190}
          y={385}
          neck={200}
          hats={["headset"]}
          talking={picked === right}
        >
          <Suit colour="#33415e" tie="#e5263a" />
        </Goose>
        <Goose
          x={610}
          y={385}
          neck={200}
          flip
          hats={["mortarboard"]}
          talking={picked === right || (over && score === 4)}
        >
          <Suit colour="#2b2350" tie="#ffc400" />
        </Goose>
        <g stroke={INK} strokeWidth="6" strokeLinejoin="round">
          <path d="M20 440H380V600H20Z" fill="#ffc400" />
          <path d="M420 440H780V600H420Z" fill="#ff5a36" />
          <path d="M400 0V600" />
        </g>
        <g className="t" fontSize="44" fill={INK}>
          <text x="46" y="494">
            WORK
          </text>
          <text x="446" y="494">
            UNI
          </text>
          <text x="354" y="494" textAnchor="end">
            {score}
          </text>
          <text x="754" y="494" textAnchor="end">
            {score}
          </text>
        </g>
        {over && score === 4 && <Confetti />}
      </Picture>
      <Keys
        keys={
          over
            ? [
                {
                  label: "Resit",
                  press: () => {
                    setTurn(0);
                    setScore(0);
                  },
                },
              ]
            : answers.map((label, i) => ({
                label,
                press: () => pick(i),
                off: picked !== null && i !== right,
              }))
        }
      />
    </>
  );
}

const DISGUISES: Hat[][] = [["wig"], ["shades"], ["trilby", "tash"], ["beret"]];

function Parade() {
  const { sound } = useTelly();
  const [turn, setTurn] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const over = turn >= PARADE.length;
  const { check, question, suspects, guilty, verdict } =
    PARADE[Math.min(turn, PARADE.length - 1)];
  const caught = picked === guilty;

  const pick = (i: number) => {
    if (caught) return;
    setPicked(i);
    if (i === guilty) sound.ding();
    else sound.honk();
  };
  const next = () => {
    setTurn(over ? 0 : turn + 1);
    setPicked(null);
  };
  return (
    <>
      <Picture
        show="parade"
        caption={
          over
            ? "Case closed. They were all the same goose."
            : caught
              ? verdict
              : picked === null
                ? question
                : "Not that one. It's just weird."
        }
        overlay={
          <div className="evidence">
            <b>{over ? "Solved" : `${check} check`}</b>
            <span>Original: &ldquo;{STATEMENT}&rdquo;</span>
          </div>
        }
      >
        <rect width="800" height="600" fill="#cdbf9f" />
        <g stroke="#a89a78" strokeWidth="5">
          {[190, 260, 330, 400].map((y) => (
            <path key={y} d={`M0 ${y}H800`} />
          ))}
        </g>
        {DISGUISES.map((hats, i) => (
          <Goose
            key={KEY_FILLS[i]}
            x={95 + i * 195}
            y={445}
            scale={0.8}
            neck={150 + ((i * 47) % 90)}
            hats={over ? [] : hats}
            talking={picked === i && !caught}
            flip={i > 1}
            tint={caught && i === guilty ? "#b9f29b" : "#fff"}
          >
            <path d="M-96 210Q-100 50-40 34H40Q100 50 96 210Z" fill="#6b6478" />
          </Goose>
        ))}
        {KEY_FILLS.map((fill, i) => (
          <g
            key={fill}
            transform={`translate(${95 + i * 195} 500)`}
            className="t"
          >
            <rect
              x="-52"
              y="-34"
              width="104"
              height="62"
              fill={fill}
              stroke={INK}
              strokeWidth="6"
            />
            <text
              y="14"
              fontSize="46"
              textAnchor="middle"
              fill={i === 2 ? INK : "#fff"}
            >
              {i + 1}
            </text>
          </g>
        ))}
        {caught && !over && (
          <g
            className="stamp"
            transform={`translate(${95 + guilty * 195} 390) rotate(-14)`}
          >
            <rect
              x="-88"
              y="-34"
              width="176"
              height="62"
              fill="#fff"
              stroke="#e5263a"
              strokeWidth="8"
            />
            <text
              y="14"
              fontSize="40"
              textAnchor="middle"
              fill="#e5263a"
              className="t"
            >
              COPIED
            </text>
          </g>
        )}
      </Picture>
      <Keys
        keys={
          over
            ? [{ label: "Reopen the case", press: next }]
            : caught
              ? [
                  {
                    label:
                      turn + 1 < PARADE.length
                        ? "Next line-up"
                        : "Close the case",
                    press: next,
                  },
                ]
              : suspects.map((label, i) => ({
                  label: `${i + 1}. ${label}`,
                  press: () => pick(i),
                }))
        }
      />
    </>
  );
}

const ROBES = ["#e5263a", "#1f9d55", "#b57b00", "#2f7bff"];
/** Lowest voice first. */
const singerFor = (step: number) => Math.max(0, Math.min(3, step));

function Choir() {
  const { sound, pointer, still } = useTelly();
  const [singing, setSinging] = useState<Record<number, number>>({});
  const [cue, setCue] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [song] = useState(() => songFor(new Date()));

  useEffect(() => {
    if (cue === null) return;
    const note: Note | undefined = song.notes[cue];
    if (!note) {
      setCue(null);
      setSinging({});
      return;
    }
    const [step, beats] = note;
    const length = beats * 270;
    sound.sing(pitch(step), length / 1000);
    setSinging({ [singerFor(step)]: step / 5 });
    const rest = setTimeout(() => setSinging({}), length * 0.8);
    const next = setTimeout(() => setCue(cue + 1), length);
    return () => {
      clearTimeout(rest);
      clearTimeout(next);
    };
  }, [cue, song, sound]);

  // Hold the pointer down over a goose and it sings; higher up, higher note.
  const conduct = (down: boolean) => {
    setTouched(true);
    if (cue !== null) return;
    if (!down) return setSinging({});
    const singer = Math.max(0, Math.min(3, Math.floor(pointer.x / 200)));
    const height = Math.max(0, Math.min(1, 1 - (pointer.y - 60) / 420));
    const step = singer * 2 + Math.round(height * 5);
    setSinging((was) => {
      if (was[singer] === height) return was;
      return { [singer]: height };
    });
    sound.sing(pitch(step), 0.4);
  };
  const hold = (singer: number) => (down: boolean) => {
    setTouched(true);
    if (cue !== null) return;
    setSinging((was) => {
      const { [singer]: _, ...rest } = was;
      return down ? { ...rest, [singer]: 0.35 + singer * 0.2 } : rest;
    });
    if (down) sound.sing(pitch(singer * 2), 1.2);
  };
  const names = Object.keys(singing);
  return (
    <>
      <Picture
        show="choir"
        overlay={<Podium conduct={conduct} />}
        caption={
          cue !== null
            ? `${song.title}, arranged for four geese`
            : names.length > 1
              ? "Finally, all at once."
              : touched
                ? "Higher up, higher note."
                : "You're conducting. Press on a goose, then drag up and down."
        }
      >
        <rect width="800" height="600" fill="#5b1231" />
        <g fill="#7a1d43" stroke={INK} strokeWidth="6">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${i * 200 + 12} 600V190Q${i * 200 + 100} 20 ${i * 200 + 188} 190V600Z`}
            />
          ))}
        </g>
        {CHOIR.map((name, i) => (
          <Goose
            key={name}
            x={100 + i * 200}
            y={420}
            scale={0.86}
            neck={170}
            flip={i > 1}
            note={singing[i]}
          >
            <path
              d="M-104 230Q-104 50-40 34H40Q104 50 104 230Z"
              fill={ROBES[i]}
            />
            <path d="M-46 30Q0 78 46 30L58 62Q0 112-58 62Z" fill="#fff" />
          </Goose>
        ))}
        <path
          d="M0 520H800V600H0Z"
          fill="#8a4a1c"
          stroke={INK}
          strokeWidth="6"
        />
        <g className="t" fontSize="34" textAnchor="middle" fill="#fff">
          {CHOIR.map((name, i) => (
            <text
              key={name}
              x={100 + i * 200}
              y="506"
              stroke={INK}
              strokeWidth="8"
              paintOrder="stroke"
            >
              {name}
            </text>
          ))}
        </g>
        {names.map((i) => (
          <g
            key={i}
            className={still ? "" : "notes"}
            fill="#ffc400"
            stroke={INK}
            strokeWidth="4"
          >
            <path
              d={`M${Number(i) * 200 + 150} 130v-58l34-8v54a14 11 0 1 1-8-10v-30l-18 4v44a14 11 0 1 1-8-10z`}
            />
          </g>
        ))}
      </Picture>
      <Keys keys={CHOIR.map((label, i) => ({ label, hold: hold(i) }))}>
        <button
          className="number"
          type="button"
          onClick={() => setCue(cue === null ? 0 : null)}
        >
          {cue === null ? `Let them do ${song.title}` : "Stop, stop, stop"}
        </button>
      </Keys>
    </>
  );
}

/** A clear sheet over the choir that turns the pointer into a baton. */
function Podium({ conduct }: { conduct: (down: boolean) => void }) {
  const { still } = useTelly();
  const [down, setDown] = useState(false);
  const [wait] = useState({ left: 0 });
  useFrame(still, (dt) => {
    wait.left -= dt;
    if (!down || still || wait.left > 0) return;
    wait.left = 0.16;
    conduct(true);
  });
  const stop = () => {
    if (!down) return;
    setDown(false);
    conduct(false);
  };
  return (
    <div
      className="podium"
      aria-hidden="true"
      onPointerDown={() => {
        setDown(true);
        wait.left = 0.16;
        // The picture has to hear where the pointer is first.
        setTimeout(() => conduct(true));
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    />
  );
}

function Closedown({ restart }: { restart: () => void }) {
  return (
    <>
      <Picture show="closedown" caption="That's all from us. Mostly me.">
        <rect width="800" height="600" fill="#8c8c96" />
        <path
          d="M0 0H800M0 100H800M0 200H800M0 300H800M0 400H800M0 500H800M100 0V600M200 0V600M300 0V600M400 0V600M500 0V600M600 0V600M700 0V600"
          stroke="#fff"
          strokeWidth="4"
        />
        <clipPath id="test-card">
          <circle cx="400" cy="290" r="245" />
        </clipPath>
        <g clipPath="url(#test-card)">
          {[
            "#fff",
            "#f7e02c",
            "#25d3e6",
            "#2fce4f",
            "#d93cd0",
            "#e5263a",
            "#2f49ff",
          ].map((fill, i) => (
            <rect
              key={fill}
              x={155 + i * 70}
              y="40"
              width="71"
              height="500"
              fill={fill}
            />
          ))}
          <path d="M150 400H650V560H150Z" fill={INK} />
          <Goose x={400} y={430} scale={1.2} neck={180}>
            <Suit colour="#1c1330" tie="#fff" />
          </Goose>
        </g>
        <circle
          cx="400"
          cy="290"
          r="245"
          fill="none"
          stroke={INK}
          strokeWidth="8"
        />
      </Picture>
      <Keys
        keys={[
          { label: "Get in touch", href: "/contact" },
          { label: "Watch it again", press: restart },
        ]}
      />
    </>
  );
}

export { Choir, Closedown, Everybody, Parade, Quiz };
