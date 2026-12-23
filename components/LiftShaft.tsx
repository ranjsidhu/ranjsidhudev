"use client";

import { useEffect, useState } from "react";
import Person from "./Person";

/**
 * The shaft down the side of the building. The car is position: sticky, so
 * scrolling alone moves it; this only works out which floor to display.
 */
export default function LiftShaft() {
  const [floor, setFloor] = useState("3A");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          const next = (target as HTMLElement).dataset.floor;
          if (isIntersecting && next) setFloor(next);
        }
      },
      // A thin line across the middle of the screen, where the car sits.
      { rootMargin: "-50% 0px -49% 0px" },
    );
    for (const room of document.querySelectorAll("[data-floor]"))
      observer.observe(room);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="shaft" aria-hidden="true">
      <div className="car">
        <span className="car-floor">{floor}</span>
        <div className="car-cabin">
          <Person look={5} />
        </div>
      </div>
    </div>
  );
}
