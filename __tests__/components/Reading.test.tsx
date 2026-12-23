/**
 * @jest-environment jsdom
 */
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Hero from "@/components/Hero";
import LensBar from "@/components/LensBar";
import Reading from "@/components/Reading";
import { threadPath } from "@/components/Threads";
import { CAREER } from "@/constants";
import { setLens } from "@/hooks/useLens";

const renderPage = () =>
  render(
    <>
      <Reading />
      <LensBar />
    </>,
  );

const pick = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

const active = (attribute: string) =>
  [...document.querySelectorAll("[data-on]")].map((el) =>
    el.getAttribute(attribute),
  );

beforeEach(() => {
  Element.prototype.scrollIntoView = jest.fn();
});

afterEach(() => {
  act(() => setLens("plain"));
  Reflect.deleteProperty(document, "startViewTransition");
});

describe("Reading", () => {
  it("starts plain, with every project in the contents", () => {
    renderPage();
    expect(screen.getByRole("button", { name: "Plain" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    for (const { id, title } of CAREER) {
      expect(screen.getByRole("link", { name: title })).toHaveAttribute(
        "href",
        `#${id}`,
      );
      expect(document.getElementById(id)).toBeInTheDocument();
    }
  });

  it("traces a repeated word with the lexical lens", async () => {
    renderPage();
    await pick("Lexical");
    expect(document.documentElement).toHaveAttribute("data-lens", "lexical");

    await userEvent.click(screen.getByRole("button", { name: /^built/ }));
    const marked = active("data-term").filter(Boolean);
    expect(marked.length).toBeGreaterThan(1);
    expect(new Set(marked)).toEqual(new Set(["built"]));
  });

  it("follows an idea from the list or by pointing at a phrase", async () => {
    renderPage();
    await pick("Semantic");
    await pick("Seeing it through");
    expect(active("data-idea")).toContain("delivery");

    await userEvent.hover(screen.getByText(/unblocking/));
    expect(active("data-idea")).toContain("people");
    expect(active("data-idea")).not.toContain("delivery");
  });

  it("shows what changed with the discrepancy lens only", async () => {
    renderPage();
    expect(screen.queryAllByRole("list", { name: "What changed" })).toEqual([]);
    await pick("Discrepancy");
    const lists = screen.getAllByRole("list", { name: "What changed" });
    expect(lists).toHaveLength(CAREER.length);
    expect(within(lists[0]).getByText("Tech lead").tagName).toBe("INS");
  });

  it("spreads the lens with a view transition where supported", async () => {
    const start = jest.fn((update: () => void) => update());
    Object.assign(document, { startViewTransition: start });
    renderPage();
    await pick("Semantic");
    expect(start).toHaveBeenCalledTimes(1);
    expect(document.documentElement).toHaveAttribute("data-lens", "semantic");
  });

  it("goes back to plain when leaving the page", async () => {
    const { unmount } = renderPage();
    await pick("Lexical");
    unmount();
    expect(document.documentElement).toHaveAttribute("data-lens", "plain");
  });
});

describe("Hero", () => {
  it("hides the duplicate headline and small print from assistive tech", () => {
    render(<Hero />);
    expect(
      screen.getAllByRole("heading", { name: "Read me closely." }),
    ).toHaveLength(1);
    expect(document.querySelector(".hero-under")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

describe("threadPath", () => {
  it("draws nothing for a single phrase", () => {
    expect(threadPath([{ x: 1, y: 2 }], -10)).toBe("");
  });

  it("runs down the margin and branches to each phrase", () => {
    const points = [
      { x: 5, y: 10 },
      { x: 40, y: 90 },
    ];
    expect(threadPath(points, -10)).toBe("M-10 10V90M-10 10H5M-10 90H40");
  });
});
