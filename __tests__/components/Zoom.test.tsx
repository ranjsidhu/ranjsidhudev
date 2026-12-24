/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import Zoom from "@/components/Zoom";
import { CAREER } from "@/constants";

const STOP_GAP = 1000;
let frames: FrameRequestCallback[] = [];
let calm = false;

const scrollTo = (stop: number) => {
  window.scrollY = stop * STOP_GAP;
  act(() => {
    fireEvent.scroll(window);
    let now = performance.now();
    for (let i = 0; i < 200 && frames.length; i++) {
      now += 40;
      for (const frame of frames.splice(0)) frame(now);
    }
  });
};

const shown = () =>
  [...document.querySelectorAll<SVGElement>("[data-scene]")]
    .filter(({ style }) => style.display !== "none")
    .map(({ dataset }) => Number(dataset.scene));

beforeEach(() => {
  frames = [];
  calm = false;
  window.scrollY = 0;
  window.requestAnimationFrame = (frame) => frames.push(frame);
  window.cancelAnimationFrame = () => {
    frames = [];
  };
  window.matchMedia = ((query: string) => ({
    matches: calm && query.includes("reduced-motion"),
  })) as typeof window.matchMedia;
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  // Captions 200px tall, one every STOP_GAP, starting on the camera's line.
  jest
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      const stops = [...document.querySelectorAll("[data-stop]")];
      const line = window.innerHeight * 0.55;
      const top = stops.indexOf(this) * STOP_GAP + line - window.scrollY;
      return { top, width: 1600, height: 200 } as DOMRect;
    });
});

afterEach(() => jest.restoreAllMocks());

describe("Zoom", () => {
  it("tells the career in order, with an address for every chapter", () => {
    render(<Zoom />);
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
    const titles = [...CAREER].reverse().map(({ title }) => title);
    expect(headings.slice(0, titles.length)).toEqual(titles);
    for (const { id } of CAREER)
      expect(document.getElementById(id)).toBeInTheDocument();
  });

  it("has a caption for every scene", () => {
    render(<Zoom />);
    expect(document.querySelectorAll("[data-stop]")).toHaveLength(
      document.querySelectorAll("[data-scene]").length,
    );
  });

  it("opens on the name alone, then zooms out as the page scrolls", () => {
    render(<Zoom />);
    expect(shown()).toEqual([0]);
    scrollTo(2);
    expect(shown().sort()).toEqual([0, 1, 2]);
    expect(screen.getByRole("link", { name: "2023" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    scrollTo(0);
    expect(shown()).toEqual([0]);
  });

  it("cuts between scenes instead of zooming with reduced motion", () => {
    calm = true;
    render(<Zoom />);
    scrollTo(1.7);
    const outer = document.querySelector('[data-scene="2"]');
    expect(Number(outer?.getAttribute("width"))).toBeCloseTo(1600);
  });

  it("lets a visitor find the differences, or be shown them", () => {
    render(<Zoom />);
    expect(screen.getByText(/you've found none/)).toBeInTheDocument();
    const mug = document.querySelector('[data-difference="mug"]');
    if (mug) fireEvent.click(mug);
    expect(screen.getByText(/you've found 1/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show me" }));
    expect(screen.getByText(/the mug has gone/)).toBeInTheDocument();
    expect(document.querySelectorAll(".ring[data-difference]")).toHaveLength(3);
  });
});
