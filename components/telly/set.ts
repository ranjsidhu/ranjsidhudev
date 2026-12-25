import { createContext, useContext, useEffect, useRef } from "react";
import { Sound } from "@/lib/telly/sound";

/** What every programme can reach: the sound, the pointer, and who's hit it. */
type TellySet = {
  sound: Sound;
  /** Where the pointer is, in the picture's own 800 by 600. */
  pointer: { x: number; y: number };
  /** Nothing should move. */
  still: boolean;
  /** Goes up each time the telly is whacked. */
  whacks: number;
};

const SetContext = createContext<TellySet>({
  sound: new Sound(),
  pointer: { x: 400, y: 260 },
  still: false,
  whacks: 0,
});

const useTelly = () => useContext(SetContext);

/** Runs every frame while things may move, or once per change if they can't. */
const useFrame = (
  still: boolean,
  frame: (dt: number, time: number) => void,
) => {
  const latest = useRef(frame);
  useEffect(() => {
    latest.current = frame;
    if (still) frame(0, 0);
  });
  useEffect(() => {
    if (still) return;
    let last = performance.now();
    let id = requestAnimationFrame(function loop(now) {
      latest.current(Math.min(0.04, (now - last) / 1000), now / 1000);
      last = now;
      id = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(id);
  }, [still]);
};

export type { TellySet };
export { SetContext, useFrame, useTelly };
