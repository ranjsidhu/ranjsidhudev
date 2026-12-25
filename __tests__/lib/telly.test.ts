import { makeCv } from "@/lib/telly/cv";
import { isFestive, pitch, songFor } from "@/lib/telly/music";

describe("makeCv", () => {
  it("fills in every line, however often it's pulled", () => {
    for (let n = 0; n < 200; n++) {
      const { name, role, skills, referee } = makeCv(n);
      for (const line of [name, role, ...skills, referee])
        expect(line).toBeTruthy();
      expect(skills[0]).not.toBe(skills[1]);
    }
  });

  it("doesn't repeat itself for a good while", () => {
    const seen = Array.from({ length: 200 }, (_, n) =>
      JSON.stringify(makeCv(n)),
    );
    expect(new Set(seen).size).toBe(200);
  });
});

describe("the choir's music", () => {
  it("doubles in pitch every seven steps", () => {
    expect(pitch(7)).toBeCloseTo(pitch(0) * 2);
    expect(pitch(1)).toBeGreaterThan(pitch(0));
  });

  it("sings carols in December and Beethoven otherwise", () => {
    expect(isFestive(new Date(2026, 11, 25))).toBe(true);
    expect(songFor(new Date(2026, 11, 25)).title).toBe("Jingle Bells");
    expect(songFor(new Date(2026, 5, 1)).title).toBe("Ode to Joy");
  });

  it("keeps each song in whole bars of four", () => {
    for (const month of [5, 11]) {
      const { notes } = songFor(new Date(2026, month, 1));
      expect(notes.reduce((sum, [, beats]) => sum + beats, 0) % 4).toBe(0);
    }
  });
});
