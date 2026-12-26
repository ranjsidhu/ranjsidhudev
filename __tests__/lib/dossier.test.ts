import { FORGERY, OPERATIONS, ORIGINAL } from "@/constants";
import { shift } from "@/lib/dossier/cipher";
import { check } from "@/lib/dossier/forgery";
import { makeShapes, POINTS } from "@/lib/dossier/shapes";

describe("shift", () => {
  it("moves letters round the alphabet and leaves the rest", () => {
    expect(shift("XYZ A", 3)).toBe("ABC D");
    expect(shift("ABC", -1)).toBe("ZAB");
  });

  it("only makes sense again after a full turn", () => {
    for (let by = 1; by < 26; by++)
      expect(shift("NATIONWIDE", by)).not.toBe("NATIONWIDE");
    expect(shift("NATIONWIDE", 26)).toBe("NATIONWIDE");
  });
});

describe("check", () => {
  it("knows the original when it sees it", () => {
    const { score, words } = check(ORIGINAL, ORIGINAL);
    expect(score).toBe(1);
    expect(
      words.filter(({ copied }) => copied).map(({ text }) => text),
    ).toEqual(["built", "microservices", "catch", "people", "copying"]);
  });

  it("isn't fooled by capitals, punctuation or endings", () => {
    expect(check(ORIGINAL, "Catching PEOPLE, copied!").score).toBe(1);
  });

  it("catches the forgery it starts with", () => {
    expect(check(ORIGINAL, FORGERY).score).toBeCloseTo(0.8);
  });

  it("lets new words through, and doesn't count small ones", () => {
    const { score, counted } = check(ORIGINAL, "My software spots the cheats");
    expect(score).toBe(0);
    expect(counted).toBe(3);
    expect(check(ORIGINAL, "").score).toBe(0);
  });
});

describe("makeShapes", () => {
  const shapes = makeShapes();

  it("has a picture for the opening, each operation and the end", () => {
    expect(shapes).toHaveLength(OPERATIONS.length + 2);
  });

  it("fills every one with real points and something to look at", () => {
    for (const shape of shapes) {
      expect(shape).toHaveLength(POINTS * 4);
      expect(shape.every(Number.isFinite)).toBe(true);
      let targets = 0;
      for (let i = 3; i < shape.length; i += 4) if (shape[i] > 0) targets++;
      expect(targets).toBeGreaterThan(POINTS * 0.04);
      expect(targets).toBeLessThan(POINTS * 0.6);
    }
  });
});
