import { SLOTS } from "@/components/Scenes";
import { cameraAt, magnification, placeScenes, SHEET } from "@/lib/zoom";

const LAST = SLOTS.length;

describe("SLOTS", () => {
  it.each(SLOTS.map((slot, i) => [i, slot] as const))(
    "%i fits inside the scene that holds it",
    (_i, { x, y, width }) => {
      expect(x).toBeGreaterThan(0);
      expect(y).toBeGreaterThan(0);
      expect(x + width).toBeLessThan(SHEET.width);
      expect(y + (width * SHEET.height) / SHEET.width).toBeLessThan(
        SHEET.height,
      );
    },
  );
});

describe("placeScenes", () => {
  it.each(Array.from({ length: LAST + 1 }, (_, i) => i))(
    "fills the view with scene %i when the camera rests on it",
    (i) => {
      const placements = placeScenes(i, SLOTS);
      expect(placements[i]?.scale).toBeCloseTo(1);
      expect(placements[i]?.x).toBeCloseTo(0);
      expect(placements[i]?.y).toBeCloseTo(0);
      expect(placements.slice(i + 1).every((place) => place === null)).toBe(
        true,
      );
    },
  );

  it("never jumps, and never shows past the edge of a scene", () => {
    let before = magnification(0, SLOTS);
    for (let camera = 0.01; camera <= LAST; camera += 0.01) {
      const now = magnification(camera, SLOTS);
      expect(now / before).toBeGreaterThan(1);
      expect(now / before).toBeLessThan(1.06);
      before = now;

      const outer = placeScenes(camera, SLOTS)[Math.ceil(camera)];
      if (!outer) throw new Error("nothing on screen");
      expect(outer.x).toBeLessThanOrEqual(1e-6);
      expect(outer.y).toBeLessThanOrEqual(1e-6);
      expect(outer.x + outer.scale * SHEET.width).toBeGreaterThanOrEqual(
        SHEET.width - 1e-6,
      );
      expect(outer.y + outer.scale * SHEET.height).toBeGreaterThanOrEqual(
        SHEET.height - 1e-6,
      );
    }
  });

  it("stops at both ends", () => {
    expect(placeScenes(-3, SLOTS)).toEqual(placeScenes(0, SLOTS));
    expect(placeScenes(99, SLOTS)).toEqual(placeScenes(LAST, SLOTS));
  });
});

describe("cameraAt", () => {
  const holds = [
    { from: 0, to: 100 },
    { from: 300, to: 400 },
    { from: 900, to: 1000 },
  ];

  it.each([
    [-50, 0],
    [60, 0],
    [200, 0.5],
    [350, 1],
    [650, 1.5],
    [5000, 2],
  ])("at scroll %i the camera is at %f", (scroll, camera) => {
    expect(cameraAt(scroll, holds)).toBeCloseTo(camera);
  });
});
