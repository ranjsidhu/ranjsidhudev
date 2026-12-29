import { renderToStaticMarkup } from "react-dom/server";
import RootLayout, { metadata, viewport } from "@/app/layout";

jest.mock("@/components", () => ({
  Header: () => <header data-testid="header" />,
  Footer: () => <footer data-testid="footer" />,
  JsonLd: jest.requireActual("@/components/JsonLd").default,
}));

jest.mock("react-hot-toast", () => ({
  Toaster: ({ position }: { position: string }) => (
    <div data-testid="toaster" data-position={position} />
  ),
}));

jest.mock("next/font/google", () => ({
  Archivo: () => ({ variable: "font-display" }),
  IBM_Plex_Mono: () => ({ variable: "font-text" }),
}));

const renderLayout = () =>
  renderToStaticMarkup(
    <RootLayout>
      <p>Page content</p>
    </RootLayout>,
  );

describe("RootLayout", () => {
  it("renders the document shell in British English", () => {
    expect(renderLayout()).toMatch(/^<html lang="en-GB"/);
  });

  it("offers a skip link to the main content", () => {
    expect(renderLayout()).toContain('href="#main">Skip to content</a>');
  });

  it("renders the header, page content, footer and toaster in order", () => {
    const html = renderLayout();
    const order = [
      'data-testid="header"',
      '<main id="main"><p>Page content</p></main>',
      'data-testid="footer"',
      'data-testid="toaster" data-position="top-center"',
    ].map((fragment) => html.indexOf(fragment));

    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("puts the site and Person structured data in the HTML", () => {
    const json = renderLayout().match(
      /<script type="application\/ld\+json">(.*?)<\/script>/,
    )?.[1];
    const [site, person] = JSON.parse(json as string)["@graph"];
    expect(site).toMatchObject({ "@type": "WebSite", name: "Ranj Sidhu" });
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Ranj Sidhu",
      jobTitle: "Tech Lead",
      worksFor: { name: "IBM" },
    });
    expect(site.publisher["@id"]).toBe(person["@id"]);
    expect(person.sameAs).toContain("https://github.com/ranjsidhu");
  });
});

describe("metadata", () => {
  it("sets the site URL and title template", () => {
    expect(metadata.metadataBase?.toString()).toBe("https://ranjsidhu.dev/");
    expect(metadata.title).toEqual({
      default: "Ranj Sidhu | Tech Lead & Software Engineer",
      template: "%s | Ranj Sidhu",
    });
  });

  it("allows indexing", () => {
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
  });

  it("links the manifest and sets the theme colour", () => {
    expect(metadata.manifest).toBe("/manifest.json");
    expect(viewport.themeColor).toBe("#07090b");
  });
});
