"use client";

import { useState } from "react";

type RoomProps = Readonly<{
  id: string;
  name: string;
  floor: string;
  children: React.ReactNode;
}>;

/** One room of the cut-open building, with a working light switch. */
export default function Room({ id, name, floor, children }: RoomProps) {
  const [lit, setLit] = useState(true);

  return (
    <section
      id={id}
      className={`room room-${id}`}
      data-floor={floor}
      data-lit={lit}
      aria-labelledby={`${id}-title`}
    >
      {children}
      <button
        type="button"
        className="light-switch"
        aria-label={`${name} lights`}
        aria-pressed={lit}
        onClick={() => setLit(!lit)}
      >
        <span aria-hidden="true" />
      </button>
    </section>
  );
}
