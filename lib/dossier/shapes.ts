/**
 * What the scan is looking at, as points: x, y, z, then a kind. Kind 0 is
 * plain, 1 is a target (picked out in orange), and 2 is a target that turns.
 */
type Shape = Float32Array;

const POINTS = 15000;

/** The same numbers every time, so the same picture every time. */
const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Point = [x: number, y: number, z: number, kind?: number];

const build = (seed: number, at: (roll: () => number, i: number) => Point) => {
  const roll = dice(seed);
  const shape = new Float32Array(POINTS * 4);
  for (let i = 0; i < POINTS; i++) {
    const [x, y, z, kind = 0] = at(roll, i);
    shape.set([x, y, z, kind], i * 4);
  }
  return shape;
};

const TAU = Math.PI * 2;

const onSphere = (roll: () => number, r: number): Point => {
  const y = roll() * 2 - 1;
  const a = roll() * TAU;
  const s = Math.sqrt(1 - y * y) * r;
  return [Math.cos(a) * s, y * r, Math.sin(a) * s];
};

/** A globe of latitude and longitude lines, with something in orbit. */
const globe = () =>
  build(1, (roll) => {
    const pick = roll();
    if (pick < 0.12) {
      const a = roll() * TAU;
      const r = 1.18 + roll() * 0.03;
      const y = Math.sin(a) * 0.5;
      return [Math.cos(a) * r, y, Math.sin(a) * r * 0.9, 1];
    }
    if (pick < 0.3) return onSphere(roll, 0.92);
    const line = Math.floor(roll() * 12);
    const a = roll() * TAU;
    if (pick < 0.65) {
      const y = -0.85 + line * 0.155;
      const r = Math.sqrt(1 - y * y) * 0.92;
      return [Math.cos(a) * r, y * 0.92, Math.sin(a) * r];
    }
    const turn = (line / 12) * Math.PI;
    const r = Math.cos(a) * 0.92;
    return [r * Math.cos(turn), Math.sin(a) * 0.92, r * Math.sin(turn)];
  });

/** Pages in mid-air, with lines of writing on. One of them matters. */
const papers = () =>
  build(2, (roll) => {
    const page = Math.floor(roll() * 11);
    const u = roll() * 2 - 1;
    let v = roll() * 2 - 1;
    const edge = roll();
    let x = u;
    if (edge < 0.25) x = Math.sign(u);
    else if (edge < 0.45) v = Math.sign(v);
    else {
      v = Math.round(v * 7) / 8;
      x = u * (0.55 + 0.25 * Math.sin(page * 3 + v * 9));
    }
    const w = x * 0.3;
    const h = v * 0.42;
    const turn = page * 2.4;
    const lean = Math.sin(page * 1.7) * 0.7;
    const cx = Math.cos(page * 2.4) * (0.25 + (page % 4) * 0.2);
    const cz = Math.sin(page * 2.4) * (0.25 + (page % 3) * 0.24);
    const cy = -0.85 + page * 0.17;
    const y = h * Math.cos(lean);
    const d = h * Math.sin(lean);
    return [
      cx + w * Math.cos(turn) - d * Math.sin(turn),
      cy + y,
      cz + w * Math.sin(turn) + d * Math.cos(turn),
      page === 6 ? 1 : 0,
    ];
  });

/** A tower on a black sea, with a beam that goes round. */
const lighthouse = () =>
  build(3, (roll) => {
    const pick = roll();
    const a = roll() * TAU;
    if (pick < 0.26) {
      const reach = roll();
      const spread = (roll() - 0.5) * 0.3 * reach;
      const side = roll() < 0.5 ? 1 : -1;
      return [
        side * reach * 1.7,
        0.72 + (roll() - 0.5) * 0.22 * reach,
        spread,
        2,
      ];
    }
    if (pick < 0.58) {
      const r = Math.sqrt(roll()) * 1.6;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      return [x, -0.92 + Math.sin(x * 7 + z * 4) * 0.035, z];
    }
    if (pick < 0.66) {
      const r = 0.15 + roll() * 0.08;
      return [Math.cos(a) * r, 0.58, Math.sin(a) * r];
    }
    if (pick < 0.72) {
      const y = roll();
      return [
        Math.cos(a) * 0.13 * (1 - y),
        0.84 + y * 0.16,
        Math.sin(a) * 0.13 * (1 - y),
      ];
    }
    const y = Math.round(roll() * 26) / 26;
    const r = 0.3 - y * 0.15;
    return [Math.cos(a) * r, -0.9 + y * 1.46, Math.sin(a) * r];
  });

/** Somebody standing up, two units tall, feet at -1. */
const person = (roll: () => number): Point => {
  const part = roll();
  const a = roll() * TAU;
  const t = roll();
  const tube = (
    [x0, y0, z0]: number[],
    [x1, y1, z1]: number[],
    r0: number,
    r1: number,
  ): Point => {
    const r = r0 + (r1 - r0) * t;
    return [
      x0 + (x1 - x0) * t + Math.cos(a) * r,
      y0 + (y1 - y0) * t,
      z0 + (z1 - z0) * t + Math.sin(a) * r * 0.8,
    ];
  };
  const side = roll() < 0.5 ? -1 : 1;
  if (part < 0.13) {
    const [x, y, z] = onSphere(roll, 0.13);
    return [x * 0.85, 0.83 + y * 1.15, z];
  }
  if (part < 0.17) return tube([0, 0.6, 0], [0, 0.72, 0], 0.06, 0.06);
  if (part < 0.3) return tube([0, 0.6, 0], [side * 0.27, 0.5, 0], 0.07, 0.08);
  if (part < 0.58) {
    const wide = 0.27 - 0.08 * t;
    return [Math.cos(a) * wide, 0.54 - t * 0.62, Math.sin(a) * 0.13];
  }
  if (part < 0.74)
    return tube([side * 0.3, 0.5, 0], [side * 0.37, -0.16, 0.04], 0.075, 0.045);
  return tube([side * 0.11, -0.06, 0], [side * 0.15, -1, 0], 0.115, 0.055);
};

/** One person, and everywhere the signal gets to. */
const alone = () =>
  build(4, (roll) => {
    const pick = roll();
    if (pick < 0.32) {
      const [x, y, z] = person(roll);
      return [x * 0.72, y * 0.72 - 0.2, z * 0.72, 1];
    }
    const a = roll() * TAU;
    if (pick < 0.8) {
      const ring = 0.2 + Math.floor(roll() * 11) * 0.15;
      return [Math.cos(a) * ring, -0.92, Math.sin(a) * ring];
    }
    const mast = Math.floor(roll() * 26);
    const angle = mast * 2.4;
    const r = 0.55 + (mast % 6) * 0.2;
    return [
      Math.cos(angle) * r,
      -0.92 + roll() * (0.2 + ((mast * 7) % 5) * 0.11),
      Math.sin(angle) * r,
    ];
  });

/** The same person twice, back to back. */
const double = () =>
  build(5, (roll) => {
    const [x, y, z] = person(roll);
    const other = roll() < 0.5;
    return other
      ? [x * 0.92 + 0.42, y * 0.92, z + 0.12, 1]
      : [x * 0.92 - 0.42, y * 0.92, z - 0.12];
  });

/** A fingerprint. Some of it matches. */
const fingerprint = () =>
  build(6, (roll) => {
    const ridge = 1 + Math.floor(Math.sqrt(roll()) * 15);
    const a = roll() * TAU;
    const r = ridge * 0.062;
    const wave = Math.sin(a * 2 + ridge * 0.35) * 0.05;
    const x = Math.cos(a) * (r + wave) * 0.78;
    const y = Math.sin(a) * (r + wave) * 1.08 + Math.cos(x * 5) * 0.06 - 0.05;
    // Ridges break and fork, or it'd just be a target.
    const gap = Math.sin(a * 5 + ridge * 4.3) > 0.86;
    const match = Math.hypot(x - 0.2, y - 0.25) < 0.27;
    return [
      x + (roll() - 0.5) * 0.012,
      gap ? y + 0.03 : y,
      (roll() - 0.5) * 0.04 - x * x * 0.4,
      match ? 1 : 0,
    ];
  });

/** Four agents, and whoever's running them. */
const team = () =>
  build(7, (roll) => {
    const who = Math.floor(roll() * 5);
    const [x, y, z] = person(roll);
    if (who === 4) return [x * 0.95, y * 0.95, z + 0.55, 1];
    const place = [-1.05, -0.52, 0.52, 1.05][who];
    return [x * 0.75 + place, y * 0.75 - 0.2, z - 0.25 - Math.abs(place) * 0.2];
  });

/** Whatever's left. */
const ash = () =>
  build(8, (roll) => {
    const [x, y, z] = onSphere(roll, 0.3 + roll() ** 0.5 * 2.2);
    return [x, y * 0.7, z, roll() < 0.12 ? 1 : 0];
  });

const makeShapes = (): Shape[] => [
  globe(),
  papers(),
  lighthouse(),
  alone(),
  double(),
  fingerprint(),
  team(),
  ash(),
];

export type { Shape };
export { makeShapes, POINTS };
