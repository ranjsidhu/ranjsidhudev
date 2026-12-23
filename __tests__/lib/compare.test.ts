import { compareText, SAMPLE_ADVERT } from "@/lib/compare";

describe("compareText", () => {
  it("sorts terms into exact, near and missing", () => {
    const result = compareText("TypeScript, Docker and Kafka");
    expect(result.direct).toEqual(["TypeScript"]);
    expect(result.related).toEqual(["Kubernetes"]);
    expect(result.missing).toEqual(["Kafka"]);
  });

  it("does not match inside longer words", () => {
    const result = compareText("JavaScript, storage, awsome, reactive");
    expect(result.missing).toEqual([]);
    expect(result.direct).toEqual([]);
    expect(result.related).toEqual(["TypeScript"]);
  });

  it("handles names with symbols", () => {
    expect(compareText("C#, C++ and .NET, plus CI / CD").missing).toEqual([
      "C#",
      "C++",
      ".NET",
    ]);
  });

  it.each([
    ["Must be SC cleared", "direct", "SC clearance"],
    ["Active SC security clearance", "direct", "SC clearance"],
    ["Security clearance required", "related", "SC clearance"],
    ["Strong Python", "direct", "Python"],
    ["A bachelor's", "direct", "First class degree"],
    ["DV clearance required", "missing", "DV clearance"],
  ] as const)("reads %j as %s", (text, verdict, label) => {
    const { direct, related, missing } = compareText(text);
    expect({ direct, related, missing }).toEqual({
      direct: [],
      related: [],
      missing: [],
      [verdict]: [label],
    });
  });

  it("takes the longest phrase when matches overlap", () => {
    expect(compareText("React Native").missing).toEqual(["React Native"]);
    expect(compareText("React Native").direct).toEqual([]);
  });

  it("does not repeat an exact match as a near one", () => {
    const result = compareText("Kubernetes and Docker");
    expect(result.direct).toEqual(["Kubernetes"]);
    expect(result.related).toEqual([]);
  });

  it.each(["", "nothing relevant <b>here</b>", SAMPLE_ADVERT])(
    "returns the text unchanged",
    (text) => {
      const { spans } = compareText(text);
      expect(spans.map((span) => span.text).join("")).toBe(text);
    },
  );
});
