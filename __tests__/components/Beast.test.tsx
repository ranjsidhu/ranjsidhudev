/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import Beast from "@/components/Beast";
import { FOODS } from "@/constants";

let frames: FrameRequestCallback[] = [];
let now = 0;

/** A canvas that accepts anything drawn on it. */
const canvas = new Proxy(
  {},
  {
    get: (target: Record<string, unknown>, key: string) =>
      target[key] ?? (() => ({ addColorStop: () => {}, width: 10 })),
    set: (target, key: string, value) => {
      target[key] = value;
      return true;
    },
  },
);

const run = (seconds: number) =>
  act(() => {
    for (let t = 0; t < seconds; t += 0.05) {
      now += 50;
      for (const frame of frames.splice(0)) frame(now);
    }
  });
const food = (name: string) => screen.getByRole("button", { name });
const eat = (name: string) => {
  fireEvent.click(food(name));
  run(2);
};

beforeEach(() => {
  frames = [];
  now = 0;
  jest.spyOn(performance, "now").mockImplementation(() => now);
  window.requestAnimationFrame = (frame) => frames.push(frame);
  window.cancelAnimationFrame = () => {
    frames = [];
  };
  window.matchMedia = (() => ({
    matches: false,
  })) as unknown as typeof window.matchMedia;
  const observer = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.ResizeObserver = observer;
  window.IntersectionObserver =
    observer as unknown as typeof IntersectionObserver;
  (globalThis as Record<string, unknown>).Path2D = class {};
  HTMLCanvasElement.prototype.getContext = (() =>
    canvas) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 900,
    height: 700,
  } as DOMRect);
  render(<Beast />);
});

afterEach(() => jest.restoreAllMocks());

describe("Beast", () => {
  it("introduces me before anything's been eaten", () => {
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "This is my career. It's hungry.",
    );
    expect(
      screen.getByRole("link", { name: "I'd rather just read about it" }),
    ).toHaveAttribute("href", "#record");
  });

  it("tells each job's story once it has been eaten", () => {
    for (const { label, title, dates, says } of FOODS) {
      eat(label);
      expect(screen.getByRole("heading", { name: title })).toBeVisible();
      expect(screen.getByText(dates)).toBeVisible();
      expect(screen.getByText(says)).toBeVisible();
    }
    expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute(
      "href",
      "/contact",
    );
  });

  it("goes back to a story without eating it twice", () => {
    eat("A CV");
    eat("A chatbot");
    fireEvent.click(food("A CV"));
    expect(
      screen.getByRole("heading", { name: "It grew up on CVs" }),
    ).toBeVisible();
  });

  it("lets go of food once a finger lifts, even with no click after it", () => {
    const cv = food("A CV");
    cv.setPointerCapture = () => {};
    const pointer = (type: string, clientX: number) =>
      fireEvent(
        cv,
        new MouseEvent(type, { bubbles: true, clientX, clientY: 0 }),
      );
    pointer("pointerdown", 0);
    pointer("pointermove", 80);
    expect(cv.style.transform).toContain("translate(80px");
    pointer("pointerup", 80);
    pointer("pointermove", 200);
    expect(cv.style.transform).toBe("");
  });

  it("answers questions once it can talk", () => {
    eat("A chatbot");
    fireEvent.change(screen.getByLabelText("Ask it something"), {
      target: { value: "what documents were you trained on" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ask" }));
    expect(screen.getByText(/That's all you're getting/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Are you AI?" }));
    expect(screen.getByText(/hair and a list of answers/)).toBeVisible();
  });

  it("runs the three checks on the copy", () => {
    eat("Someone else's essay");
    const grab = screen.getByRole("button", { name: "Grab the copy" });
    for (const check of [/Lexical/, /Semantic/, /Discrepancy/]) {
      fireEvent.click(grab);
      expect(
        screen.getByText(new RegExp(`${check.source} check`)),
      ).toBeVisible();
    }
  });

  it("stops moving altogether when it's asleep", () => {
    fireEvent.click(screen.getByRole("button", { name: "Let it sleep" }));
    run(2);
    expect(frames).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Wake it up" }));
    expect(frames).toHaveLength(1);
  });
});
