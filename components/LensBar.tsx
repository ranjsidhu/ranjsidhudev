"use client";

import { LENSES } from "@/constants";
import { setLens, useLens } from "@/hooks/useLens";

export default function LensBar() {
  const lens = useLens();

  const pick = (
    event: React.MouseEvent<HTMLButtonElement>,
    id: (typeof LENSES)[number]["id"],
  ) => {
    const box = event.currentTarget.getBoundingClientRect();
    setLens(id, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
    // From the headline, bring the text the lens applies to into view.
    const text = document.getElementById("text");
    if (text && text.getBoundingClientRect().top > window.innerHeight * 0.6)
      text.scrollIntoView();
  };

  return (
    <fieldset className="lens-bar">
      <legend className="sr-only">Choose a lens for the text</legend>
      {LENSES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          data-for={id}
          aria-pressed={lens === id}
          onClick={(event) => pick(event, id)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}
