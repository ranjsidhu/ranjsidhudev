import { findEchoes, parseSegments, plainText, tokenise } from "@/lib/reading";
import type { CareerEntry } from "@/types";

const entry = (id: string, text: string): CareerEntry => ({
  id,
  title: id,
  dates: "",
  role: "",
  text: [text],
  tech: [],
  changes: [],
});

describe("parseSegments", () => {
  it("separates plain, idea and redacted text", () => {
    expect(parseSegments("I {systems|built it} for {redacted|xx}.")).toEqual([
      { text: "I " },
      { text: "built it", idea: "systems" },
      { text: " for " },
      { text: "xx", redacted: true },
      { text: "." },
    ]);
  });
});

describe("tokenise", () => {
  it("keeps every character and skips small words and numbers", () => {
    const text = "The CI/CD pipelines, in 2024.";
    const pieces = tokenise(text);
    expect(pieces.map((p) => p.text).join("")).toBe(text);
    expect(pieces.flatMap((p) => p.term ?? [])).toEqual(["ci/cd", "pipelines"]);
  });
});

describe("findEchoes", () => {
  it("counts words shared between entries, ignoring case and redactions", () => {
    const echoes = findEchoes([
      entry("a", "Built a tool. {redacted|secret} alone alone"),
      entry("b", "I {systems|built} the secret tool, built well"),
    ]);
    expect(echoes).toEqual([
      { term: "built", count: 3, entries: 2 },
      { term: "tool", count: 2, entries: 2 },
    ]);
  });
});

describe("plainText", () => {
  it("drops mark-up and never prints redacted words", () => {
    const text = plainText([entry("a", "{people|Led} {redacted|secret}")]);
    expect(text).toBe("Led █████");
  });
});
