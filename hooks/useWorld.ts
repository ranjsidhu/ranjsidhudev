import { type RefObject, useEffect, useRef } from "react";
import { FOODS } from "@/constants";
import { type Beat, World } from "@/lib/beast/world";
import type { FoodId } from "@/types";

/** Time to nod off before the drawing stops altogether. */
const NOD_OFF_MS = 900;
/** Slower than this on average and it gets half the hair. */
const SLOW_MS = 24;

const paintFood = () => {
  const paths = new Map(
    FOODS.map(({ id, art }) => [
      id,
      art.map(([d, fill]) => [new Path2D(d), fill] as const),
    ]),
  );
  return (ctx: CanvasRenderingContext2D, id: FoodId) => {
    for (const [path, fill] of paths.get(id) ?? []) {
      ctx.fillStyle = fill;
      ctx.fill(path);
    }
  };
};

type Parts = {
  stage: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  den: RefObject<HTMLElement | null>;
  bubble: RefObject<HTMLElement | null>;
};

/**
 * Runs the creature's world on the canvas for as long as it's on screen and
 * awake, and hands it back so that the page can feed it.
 */
const useWorld = (
  { stage, canvas, den, bubble }: Parts,
  asleep: boolean,
  onBeat: (beat: Beat) => void,
) => {
  const world = useRef<World | null>(null);
  const tell = useRef(onBeat);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    tell.current = onBeat;
  });

  useEffect(() => {
    const box = stage.current;
    const sheet = canvas.current;
    const ctx = sheet?.getContext("2d");
    if (!box || !sheet || !ctx || !den.current) return;
    const live = new World(paintFood(), (beat) => tell.current(beat));
    world.current = live;
    live.font = getComputedStyle(box).fontFamily;
    live.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = 1;
    let frame = 0;
    let before = 0;
    let average = 16;
    let visible = true;
    let sleepy = 0;

    const measure = () => {
      const outer = box.getBoundingClientRect();
      const inner = den.current?.getBoundingClientRect();
      if (!inner) return;
      scale = Math.min(2, window.devicePixelRatio || 1);
      sheet.width = Math.round(outer.width * scale);
      sheet.height = Math.round(outer.height * scale);
      live.resize(outer.width, outer.height, {
        left: inner.left - outer.left,
        top: inner.top - outer.top,
        width: inner.width,
        height: inner.height,
      });
    };

    const placeBubble = () => {
      const say = bubble.current;
      if (!say) return;
      const twin = say.dataset.speaker === "twin" ? live.twinSpeaker : null;
      const { x, y } = twin ?? live.speaker;
      const most = box.clientWidth - say.offsetWidth - 12;
      const left = Math.min(most, Math.max(12, x));
      // Never up over the words, which sit above the den on a phone.
      const top = Math.max(
        (den.current?.offsetTop ?? 0) + say.offsetHeight + 8,
        y,
      );
      say.style.transform = `translate(${left}px, ${top}px) translateY(-100%)`;
    };

    const tick = (now: number) => {
      const gap = now - before;
      before = now;
      average += (Math.min(gap, 100) - average) * 0.03;
      if (average > SLOW_MS) live.star.fur.thin = 2;
      // Two short steps are steadier than a long one.
      const dt = Math.min(gap, 50) / 2000;
      live.update(dt);
      live.update(dt);
      live.draw(ctx, scale);
      placeBubble();
      sleepy = live.star.asleep ? sleepy + gap : 0;
      frame = visible && sleepy < NOD_OFF_MS ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      sleepy = 0;
      if (frame || !visible) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = run;

    const move = (e: PointerEvent) => {
      const { left, top } = box.getBoundingClientRect();
      live.pointer = { x: e.clientX - left, y: e.clientY - top };
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const resized = new ResizeObserver(() => {
      measure();
      run();
    });
    measure();
    run();
    seen.observe(box);
    resized.observe(box);
    resized.observe(den.current);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      world.current = null;
    };
  }, [stage, canvas, den, bubble]);

  useEffect(() => {
    if (world.current) world.current.star.asleep = asleep;
    wake.current();
  }, [asleep]);

  return world;
};

export { useWorld };
