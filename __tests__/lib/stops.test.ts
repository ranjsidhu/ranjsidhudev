import { nextStop } from "@/lib/dossier/stops";

// Four sections in a 900 tall window. The third is too tall to fit.
const page = { tops: [0, 900, 1800, 3000], view: 900, end: 3400 };

const tall = { ...page, tops: [0, 900, 1800, 3600], end: 4000 };

describe("nextStop", () => {
  it("goes exactly one section at a time", () => {
    expect(nextStop(0, 1, page)).toBe(900);
    expect(nextStop(900, 1, page)).toBe(1800);
    expect(nextStop(900, -1, page)).toBe(0);
  });

  it("forgives being a pixel out", () => {
    expect(nextStop(899, 1, page)).toBe(1800);
    expect(nextStop(901.4, -1, page)).toBe(0);
  });

  it("lets you read a tall section before moving on", () => {
    expect(nextStop(1800, 1, tall)).toBeNull();
    expect(nextStop(2200, 1, tall)).toBeNull();
    expect(nextStop(2200, -1, tall)).toBeNull();
  });

  it("finishes off a sliver in one go", () => {
    expect(nextStop(1950, 1, page)).toBe(2100);
    expect(nextStop(2100, 1, page)).toBe(3000);
    expect(nextStop(2000, -1, page)).toBe(1800);
  });

  it("comes back into a tall section at the bottom", () => {
    expect(nextStop(3000, -1, page)).toBe(2100);
  });

  it("never leaves you between two sections", () => {
    expect(nextStop(400, 1, page)).toBe(900);
    expect(nextStop(400, -1, page)).toBe(0);
  });

  it("reaches the end, and stops there", () => {
    expect(nextStop(3000, 1, page)).toBe(3400);
    expect(nextStop(3400, 1, page)).toBeNull();
    expect(nextStop(0, -1, page)).toBeNull();
  });
});
