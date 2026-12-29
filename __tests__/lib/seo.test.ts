import { existsSync, globSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { pageMetadata, projectJsonLd, siteJsonLd } from "@/lib/seo";

describe("pageMetadata", () => {
  it("gives every page its own canonical URL and a full social card", () => {
    const page = pageMetadata({ path: "/contact", title: "Contact" });
    expect(page.title).toEqual({ absolute: "Contact | Ranj Sidhu" });
    expect(page.alternates?.canonical).toBe("/contact");
    expect(page.openGraph).toMatchObject({
      title: "Contact | Ranj Sidhu",
      url: "/contact",
      images: [expect.objectContaining({ url: "/og.png" })],
    });
    expect(page.twitter).toMatchObject({
      title: "Contact | Ranj Sidhu",
      images: ["/og.png"],
    });
  });

  it("falls back to the site title, and leaves absolute titles alone", () => {
    expect(pageMetadata({ path: "/" }).title).toEqual({
      absolute: "Ranj Sidhu | Tech Lead & Software Engineer",
    });
    expect(
      pageMetadata({ path: "/about", title: "About Ranj", absolute: true })
        .title,
    ).toEqual({ absolute: "About Ranj" });
  });
});

describe("structured data", () => {
  it("puts a project under Projects", () => {
    expect(projectJsonLd("a-site", "A Site").itemListElement).toEqual([
      expect.objectContaining({ position: 1, name: "Projects" }),
      expect.objectContaining({
        position: 2,
        item: "https://ranjsidhu.dev/projects/a-site",
      }),
    ]);
  });

  it("claims the right X account", () => {
    expect(JSON.stringify(siteJsonLd)).toContain('"https://x.com/ranjsidhu9"');
    expect(pageMetadata({ path: "/" }).twitter?.creator).toBe("@ranjsidhu9");
  });
});

describe("sitemap", () => {
  it("lists every page, and nothing else", () => {
    const pages = globSync("app/(pages)/**/page.tsx").map(
      (file) =>
        `https://ranjsidhu.dev/${file.replace(/^app\/\(pages\)\/|\/?page\.tsx$/g, "")}`,
    );
    expect(
      sitemap()
        .map(({ url }) => url)
        .sort(),
    ).toEqual(pages.sort());
    // A static file would win over the generated one.
    expect(existsSync("public/sitemap.xml")).toBe(false);
  });
});
