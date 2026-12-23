import { renderToStaticMarkup } from "react-dom/server";
import RootLayout, { metadata } from "@/app/layout";

jest.mock("@/components", () => ({
  LiftPanel: () => <nav data-testid="panel" />,
  LiftDoors: () => <div data-testid="doors" />,
  Footer: () => <footer data-testid="footer" />,
}));

jest.mock("react-hot-toast", () => ({
  Toaster: ({ position }: { position: string }) => (
    <div data-testid="toaster" data-position={position} />
  ),
}));

jest.mock("next/font/google", () => ({
  Dela_Gothic_One: () => ({ variable: "font-display" }),
  Familjen_Grotesk: () => ({ variable: "font-text" }),
}));

const mockScript = jest.fn();
jest.mock("next/script", () => ({
  __esModule: true,
  default: (props: { id: string; type: string; children: string }) => {
    mockScript(props);
    return <script id={props.id} type={props.type} />;
  },
}));

const renderLayout = () =>
  renderToStaticMarkup(
    <RootLayout>
      <p>Page content</p>
    </RootLayout>,
  );

describe("RootLayout", () => {
  it("renders the document shell in English", () => {
    const html = renderLayout();
    expect(html).toMatch(/^<html lang="en"/);
    expect(html).toContain('<meta name="theme-color" content="#ffc72c"/>');
  });

  it("links the web manifest and RSS feed", () => {
    const html = renderLayout();
    expect(html).toContain('<link rel="manifest" href="/manifest.json"/>');
    expect(html).toContain(
      '<link rel="alternate" type="application/rss+xml" title="RSS Feed for Ranj Sidhu" href="/feed.xml"/>',
    );
  });

  it("sets the time of day before the page content renders", () => {
    const html = renderLayout();
    const boot = html.indexOf("dataset.time");
    expect(boot).toBeGreaterThan(0);
    expect(boot).toBeLessThan(html.indexOf("<body"));
  });

  it("offers a skip link to the main content", () => {
    expect(renderLayout()).toContain('href="#main">Skip to content</a>');
  });

  it("renders the panel, page content, footer and toaster in order", () => {
    const html = renderLayout();
    const order = [
      'data-testid="panel"',
      '<main id="main"><p>Page content</p></main>',
      'data-testid="footer"',
      'data-testid="toaster" data-position="top-center"',
    ].map((fragment) => html.indexOf(fragment));

    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("embeds Person structured data as JSON-LD", () => {
    renderLayout();
    const props = mockScript.mock.calls[0][0];
    expect(props.id).toBe("json-ld");
    expect(props.type).toBe("application/ld+json");

    const data = JSON.parse(props.children);
    expect(data).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Ranj Sidhu",
      url: "https://ranjsidhu.dev",
    });
    expect(data.sameAs).toEqual(
      expect.arrayContaining(["https://github.com/ranjsidhu"]),
    );
  });
});

describe("metadata", () => {
  it("sets the site URL and title template", () => {
    expect(metadata.metadataBase?.toString()).toBe("https://ranjsidhu.dev/");
    expect(metadata.title).toEqual({
      default: "Ranj Sidhu",
      template: "%s | Ranj Sidhu",
    });
  });

  it("allows indexing", () => {
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
  });

  it("configures the social preview image", () => {
    expect(metadata.openGraph).toMatchObject({
      url: "https://ranjsidhu.dev",
      images: [expect.objectContaining({ url: "/og.png" })],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["/og.png"],
    });
  });
});
