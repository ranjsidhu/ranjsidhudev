"use client";

import { PAINTS } from "@/constants";
import { usePaint } from "@/hooks/useBuilding";
import { setPaint } from "@/lib/building";

/** Skills as tins of paint. Opening one repaints the building. */
export default function PaintShelf() {
  const current = usePaint();

  return (
    <ul className="shelf">
      {PAINTS.map(({ slug, skill, hex }) => (
        <li key={slug}>
          <button
            type="button"
            className="tin"
            style={{ "--paint": hex } as React.CSSProperties}
            aria-pressed={slug === current}
            onClick={() => setPaint(slug)}
          >
            <span className="tin-label">{skill}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
