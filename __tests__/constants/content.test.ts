import { CAREER, IDEAS, navLinks, PROJECTS } from "@/constants";
import { parseSegments } from "@/lib/reading";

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
  const ideas = new Set<string>(IDEAS.map(({ id }) => id));

  it.each(CAREER)("$id only uses mark-up the site understands", (entry) => {
    for (const text of entry.text) {
      for (const [, tag] of text.matchAll(/\{([a-z]+)\|/g))
        expect(tag === "redacted" || ideas.has(tag)).toBe(true);
      const rendered = parseSegments(text).map((segment) => segment.text);
      expect(rendered.join("")).not.toMatch(/[{}|]/);
    }
  });

  it("does not name the client", () => {
    expect(JSON.stringify(CAREER)).not.toMatch(/\bDWP\b|work and pensions/i);
  });
});
