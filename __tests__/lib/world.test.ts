import { FOODS } from "@/constants";
import { Creature } from "@/lib/beast/creature";
import { type Beat, World } from "@/lib/beast/world";
import type { FoodId } from "@/types";

const DEN = { left: 400, top: 0, width: 800, height: 700 };
const STEP = 1 / 120;

let beats: Beat[] = [];
let world: World;

const run = (seconds: number) => {
  for (let t = 0; t < seconds; t += STEP) world.update(STEP);
};
const eat = (id: FoodId) => {
  world.feed(id, { x: 100, y: 650 });
  run(2);
};
const swallowed = () =>
  beats.flatMap((beat) => (beat.type === "swallowed" ? [beat.id] : []));

beforeEach(() => {
  beats = [];
  world = new World(
    () => {},
    (beat) => beats.push(beat),
  );
  world.resize(1200, 800, DEN);
  run(0.5);
});

describe("World", () => {
  it("opens wide for food that's close, and shuts when it's taken away", () => {
    world.bait = world.star.mouth;
    run(1);
    expect(world.star.open.value).toBeGreaterThan(0.8);
    world.bait = null;
    run(1.5);
    expect(world.star.open.value).toBeLessThan(0.05);
  });

  it("only accepts food dropped near its mouth", () => {
    expect(world.canReach(world.star.mouth)).toBe(true);
    expect(world.canReach({ x: 60, y: 60 })).toBe(false);
  });

  it("chews before it swallows, and eats a queue in order", () => {
    world.feed("cv", { x: 0, y: 0 });
    world.feed("chat", { x: 0, y: 0 });
    run(0.6);
    expect(swallowed()).toEqual([]);
    run(3.5);
    expect(swallowed()).toEqual(["cv", "chat"]);
    expect(world.busy).toBe(false);
  });

  it("grows with each new food, whatever the order, but not on seconds", () => {
    let size = world.star.rx;
    for (const { id } of [...FOODS].reverse()) {
      eat(id);
      run(2);
      expect(world.star.rx).toBeGreaterThan(size);
      size = world.star.rx;
    }
    eat("cv");
    run(3);
    expect(world.star.rx).toBeCloseTo(size, -1);
    for (const value of [world.star.x, world.star.y, world.star.rx])
      expect(Number.isFinite(value)).toBe(true);
  });

  it("turns the lights off for the lighthouse, and on again", () => {
    eat("lamp");
    run(1);
    expect(world.dark).toBeGreaterThan(0.95);
    world.act();
    run(1.5);
    expect(world.dark).toBeLessThan(0.05);
  });

  it("takes three catches to finish off the copy, then it can come back", () => {
    eat("copy");
    for (let i = 0; i < 3; i++) world.act();
    expect(beats.filter(({ type }) => type === "caught")).toEqual([
      { type: "caught", times: 1 },
      { type: "caught", times: 2 },
      { type: "caught", times: 3 },
    ]);
    run(2);
    expect(world.twinSpeaker).toBeNull();
    world.act();
    run(0.5);
    expect(world.twinSpeaker).not.toBeNull();
  });

  it("sees the copy off when it eats something else", () => {
    eat("copy");
    expect(world.twinSpeaker).not.toBeNull();
    eat("degree");
    run(3);
    expect(world.twinSpeaker).toBeNull();
  });

  it("drops crates on the team until someone knocks them off", () => {
    eat("cake");
    world.act();
    expect(beats.some(({ type }) => type === "unblocked")).toBe(false);
    run(3);
    expect(beats).toContainEqual({ type: "blocked", name: "Dev" });
    world.act();
    expect(beats.at(-1)).toEqual({ type: "unblocked", times: 1 });
  });
});

describe("Creature", () => {
  const at = { x: 300, floor: 500, size: 100 };
  const make = () =>
    new Creature({
      hairs: 50,
      coat: { dark: "#000000", base: "#888888", light: "#ffffff" },
      eyes: [[0, 0, 0.3]],
    });

  it("lands back on the floor after a hop", () => {
    const body = make();
    const step = () => body.step(STEP, at, 0, at as never);
    step();
    const resting = body.y;
    body.jump(700);
    for (let i = 0; i < 20; i++) step();
    expect(body.y).toBeLessThan(resting - 40);
    for (let i = 0; i < 400; i++) step();
    expect(body.hop).toBe(0);
    expect(body.y).toBeCloseTo(resting, -1);
  });

  it("knows when it's being touched", () => {
    const body = make();
    body.step(STEP, at, 0, { x: 0, y: 0 });
    expect(body.contains(body)).toBe(true);
    expect(body.contains({ x: 0, y: 0 })).toBe(false);
  });
});
