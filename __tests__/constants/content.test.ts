import { readFileSync } from "node:fs";
import {
  DEFAULT_PAINT,
  floorFor,
  navLinks,
  PAINTS,
  PROJECTS,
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

describe("PAINTS", () => {
  const css = readFileSync("app/globals.css", "utf8");

  it("has unique slugs and includes the default", () => {
    const slugs = PAINTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toContain(DEFAULT_PAINT);
  });

  it.each(PAINTS)("$slug has a matching facade rule in the CSS", (paint) => {
    const rule = css.split(`[data-paint="${paint.slug}"]`)[1]?.split("}")[0];
    expect(rule).toContain(`--facade: ${paint.hex};`);
  });
});

describe("navLinks", () => {
  it("starts with the home page and uses unique paths", () => {
    expect(navLinks[0]).toEqual({ href: "/", label: "Home", floor: "R" });
    const hrefs = navLinks.map((l) => l.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of hrefs) expect(href.startsWith("/")).toBe(true);
  });
});

describe("floorFor", () => {
  it.each([
    ["/", "R"],
    ["/projects", "3"],
    ["/projects/stellar-recruitment", "3"],
    ["/security", "B"],
    ["/projectsish", "?"],
    ["/nowhere", "?"],
  ])("puts %s on floor %s", (path, floor) => {
    expect(floorFor(path)).toBe(floor);
  });
});
