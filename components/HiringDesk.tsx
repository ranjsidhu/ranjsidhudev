"use client";

import { useState } from "react";
import Person from "./Person";

const STAGES = ["Applied", "Interview", "Placed"];
const CANDIDATES = ["Asha", "Rory", "Mei", "Kofi", "Elsa", "Sam"];
const START = [0, 0, 0, 1, 0, 2];

/** A toy recruitment pipeline: click a candidate to move them on a stage. */
export default function HiringDesk() {
  const [stages, setStages] = useState(START);
  const [news, setNews] = useState("");
  const next = stages.findIndex((stage) => stage < STAGES.length - 1);

  const advance = (index: number) => {
    const stage = Math.min(stages[index] + 1, STAGES.length - 1);
    setStages(stages.map((s, i) => (i === index ? stage : s)));
    setNews(`${CANDIDATES[index]}: ${STAGES[stage]}`);
  };

  const reset = () => {
    setStages(START);
    setNews("New candidates have arrived");
  };

  // Candidates share their stage's third of the floor evenly.
  const position = (index: number) => {
    const stage = stages[index];
    const queue = stages.flatMap((s, i) => (s === stage ? [i] : []));
    const slot = (queue.indexOf(index) + 0.5) / Math.max(queue.length, 2);
    return `${((stage + slot) / STAGES.length) * 100}%`;
  };

  return (
    <div className="hiring">
      <div className="hiring-floor">
        {STAGES.map((stage, i) => (
          <div key={stage} className="hiring-stage">
            <p className="hiring-sign">
              {stage} <b>{stages.filter((s) => s === i).length}</b>
            </p>
          </div>
        ))}
        {CANDIDATES.map((name, i) => (
          <button
            key={name}
            type="button"
            className="candidate"
            style={{ left: position(i) }}
            disabled={stages[i] === STAGES.length - 1}
            aria-label={`Move ${name} on from ${STAGES[stages[i]]}`}
            onClick={() => advance(i)}
          >
            <Person look={i} />
          </button>
        ))}
      </div>
      <div className="hiring-controls">
        <button
          type="button"
          className="btn btn-sun"
          onClick={() => (next === -1 ? reset() : advance(next))}
        >
          {next === -1 ? "Bring in new candidates" : "Move someone along"}
        </button>
        <p role="status">{news || "Or click a candidate"}</p>
      </div>
    </div>
  );
}
