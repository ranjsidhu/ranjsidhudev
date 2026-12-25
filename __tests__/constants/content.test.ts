import {
  answer,
  CAREER,
  FOODS,
  NOTES,
  navLinks,
  PROJECTS,
  QUESTIONS,
  SHRUG,
} from "@/constants";

describe("PROJECTS", () => {
  it("has unique slugs", () => {
    const slugs = PROJECTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(PROJECTS)("$slug has complete, well-formed content", (project) => {
    expect(project.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(project.title.trim()).not.toBe("");
    expect(project.summary.trim()).not.toBe("");
    expect(project.tech.length).toBeGreaterThan(0);
    expect(project.highlights.length).toBeGreaterThan(0);
    expect(new URL(project.url).protocol).toBe("https:");
  });
});

describe("navLinks", () => {
  it("starts with the home page and uses unique paths", () => {
    expect(navLinks[0]).toEqual({ href: "/", label: "Home" });
    const hrefs = navLinks.map((l) => l.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(href.startsWith("/")).toBe(true);
  });
});

describe("CAREER", () => {
  it.each(CAREER)("$id is complete", ({ title, dates, role, text }) => {
    for (const value of [title, dates, role, ...text])
      expect(value.trim()).not.toBe("");
  });

  it("gives the apprenticeship its full dates", () => {
    const degree = CAREER.find(({ id }) => id === "degree");
    expect(degree?.dates).toBe(
      "Degree apprentice, September 2022 to July 2026",
    );
  });

  it("does not name the client", () => {
    expect(JSON.stringify(CAREER)).not.toMatch(/\bDWP\b|work and pensions/i);
  });
});

describe("what the creature says", () => {
  it("has an answer for every suggested question", () => {
    for (const question of QUESTIONS) expect(answer(question)).not.toBe(SHRUG);
  });

  it("admits when it doesn't know", () => {
    expect(answer("what is the capital of France")).toBe(SHRUG);
  });

  it("gives nothing away", () => {
    const everything = [
      JSON.stringify([FOODS, NOTES]),
      ...["client", "documents", "who are you for", "where", "secret"].map(
        answer,
      ),
    ].join(" ");
    expect(everything).not.toMatch(/\bDWP\b|work and pensions/i);
  });

  it("agrees with the dates in the career history", () => {
    const dates = CAREER.map((entry) => entry.dates).join(" ");
    const degree = FOODS.find(({ id }) => id === "degree");
    expect(degree?.dates).toBe("September 2022 to July 2026");
    for (const { id, dates: eaten } of FOODS)
      if (id !== "cake") expect(dates).toContain(eaten);
  });
});
