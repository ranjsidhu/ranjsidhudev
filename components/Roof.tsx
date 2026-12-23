"use client";

import Link from "next/link";
import { useTime } from "@/hooks/useBuilding";
import { toggleTime } from "@/lib/building";
import Skyline from "./Skyline";

const SIGN = ["Ranj", "Sidhu"];

const WaterTower = () => (
  <svg className="water-tower" viewBox="0 0 200 330" aria-hidden="true">
    <g fill="none" stroke="var(--iron)" strokeWidth="9">
      <path d="M44 180 26 330M156 180l18 150M84 180l-6 150M116 180l6 150" />
      <path strokeWidth="5" d="M40 214l128 62M160 214 32 276M32 278h136" />
    </g>
    <path fill="#a9562b" d="M28 74h144v112H28Z" />
    <path fill="#8a4120" d="M118 74h54v112h-54Z" />
    <path
      stroke="#6d3118"
      strokeWidth="3"
      d="M52 74v112M76 74v112M100 74v112M124 74v112M148 74v112"
    />
    <path stroke="var(--iron)" strokeWidth="6" d="M26 98h148M26 162h148" />
    <path fill="var(--iron)" d="M16 76 100 14l84 62Z" />
    <path stroke="var(--iron)" strokeWidth="5" d="M100 20V0" />
  </svg>
);

const Cat = () => (
  <svg className="cat" viewBox="0 0 120 90" aria-hidden="true">
    <path
      className="cat-tail"
      fill="none"
      stroke="var(--iron)"
      strokeWidth="9"
      strokeLinecap="round"
      d="M22 78C-4 74 4 40 18 44"
    />
    <path
      fill="var(--iron)"
      d="M16 88c-2-34 18-48 44-46l4-28 12 9h14l12-9 3 30c0 12-7 19-14 21l3 23Z"
    />
    <path fill="#ffc72c" d="M75 36h5v5h-5ZM90 36h5v5h-5Z" />
  </svg>
);

/** The top of the building: open sky, and a name you can't miss. */
export default function Roof() {
  const isNight = useTime() === "night";

  return (
    <section className="roof" data-floor="R">
      <Skyline />
      <button
        type="button"
        className="sun"
        aria-label={isNight ? "Raise the sun" : "Bring on the night"}
        onClick={toggleTime}
      />
      <span className="cloud cloud-a" aria-hidden="true" />
      <span className="cloud cloud-b" aria-hidden="true" />

      <div className="roof-intro">
        <p className="roof-lead">
          Software engineer in the UK. I build websites and web apps, from the
          front door down to the plumbing.
        </p>
        <div className="roof-actions">
          <a className="btn btn-ink" href="#hiring">
            Look inside
          </a>
          <Link className="btn btn-line" href="/contact">
            Get in touch
          </Link>
        </div>
      </div>

      <div className="rooftop">
        <h1 className="sign" aria-label="Ranj Sidhu">
          {SIGN.map((word) => (
            <span key={word} className="sign-row" aria-hidden="true">
              {word.split("").map((letter, i) => (
                <span
                  key={letter}
                  className="sign-letter"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <WaterTower />
        <Cat />
      </div>
    </section>
  );
}
