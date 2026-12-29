import {
  AGENTS,
  CAREER,
  IBM_PROJECTS,
  navLinks,
  OPERATIONS,
  PROJECTS,
  REFUSALS,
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

describe("IBM_PROJECTS", () => {
  it.each(IBM_PROJECTS)("$slug is about a real job", ({ job }) => {
    expect(CAREER.map(({ id }) => id)).toContain(job);
  });

  it("does not name the client", () => {
    expect(JSON.stringify(IBM_PROJECTS)).not.toMatch(
      /\bDWP\b|work and pensions/i,
    );
  });
});

describe("OPERATIONS", () => {
  it("agrees with the dates in the career history", () => {
    for (const { dates, job } of OPERATIONS) {
      const entry = CAREER.find(({ id }) => id === job);
      expect(`${entry?.dates} ${entry?.later?.dates}`).toContain(dates);
    }
  });

  it("gives nothing away", () => {
    expect(JSON.stringify([OPERATIONS, REFUSALS, AGENTS])).not.toMatch(
      /\bDWP\b|work and pensions/i,
    );
  });
});
