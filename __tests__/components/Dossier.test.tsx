/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Dossier from "@/components/dossier/Dossier";
import { CAREER, OPERATIONS, ORIGINAL, REFUSALS } from "@/constants";

const operation = (id: string) =>
  within(document.getElementById(id) as HTMLElement);
const bars = (id: string) =>
  operation(id).getAllByRole("button", { name: /Pull off the bar/ });

/** jsdom has no PointerEvent, but a mouse event carries what's needed. */
const pointer = (el: Element, type: string, clientX: number) =>
  fireEvent(
    el,
    new MouseEvent(type, { bubbles: true, clientX, clientY: 0, button: 0 }),
  );

beforeEach(() => {
  // jsdom has no layout, so there is nowhere to scroll to.
  Element.prototype.scrollIntoView = () => {};
  window.matchMedia = (() => ({
    matches: true,
  })) as unknown as typeof window.matchMedia;
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  render(<Dossier />);
});

describe("the briefing", () => {
  it("says who I am without anything being pulled off", () => {
    expect(
      screen.getByRole("heading", { level: 1, name: "Ranj Sidhu" }),
    ).toBeVisible();
    expect(screen.getByText(/Tech lead at IBM.*SC cleared/)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Skip to the plain version" }),
    ).toHaveAttribute("href", "#record");
  });

  it("names and dates every operation", () => {
    for (const { id, dates, job } of OPERATIONS) {
      expect(operation(id).getByText(dates)).toBeVisible();
      expect(
        operation(id).getByRole("link", { name: "Read the full file" }),
      ).toHaveAttribute("href", `#${job}`);
    }
  });
});

describe("the plain version", () => {
  const file = (name: RegExp) => screen.getByRole("button", { name });

  it("has a bar for every job, with the newest open", () => {
    const record = within(document.getElementById("record") as HTMLElement);
    expect(record.getAllByRole("button")).toHaveLength(CAREER.length);
    expect(file(/^Plagiarism detection platform/)).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    for (const { text } of CAREER)
      for (const paragraph of text)
        expect(record.getByText(paragraph)).toBeInTheDocument();
  });

  it("opens one at a time", () => {
    fireEvent.click(file(/^Generative AI chatbot/));
    expect(
      CAREER.map(({ id }) => document.getElementById(id)?.dataset.open),
    ).toEqual(["false", "false", "true", "false", "false"]);
  });

  it("opens whichever one a link asks for", () => {
    act(() => {
      window.location.hash = "#lighthouse";
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(file(/^Generative AI Lighthouse/)).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    window.history.replaceState(null, "", "/");
  });
});

describe("the bars", () => {
  it("come off when pressed, and uncover the word", () => {
    const word = operation("paper-trail").getByText("TRAIL");
    expect(word).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(bars("paper-trail")[0]);
    expect(word).toHaveAttribute("aria-hidden", "false");
  });

  it("come off when dragged far enough, but only once", () => {
    const count = bars("paper-trail").length;
    const [bar] = bars("paper-trail");
    pointer(bar, "pointerdown", 0);
    pointer(bar, "pointermove", 30);
    pointer(bar, "pointerup", 30);
    fireEvent.click(bar);
    expect(bars("paper-trail")).toHaveLength(count);
    pointer(bar, "pointerdown", 0);
    pointer(bar, "pointermove", 200);
    pointer(bar, "pointerup", 200);
    expect(bars("paper-trail")).toHaveLength(count - 1);
  });

  it("have more bars underneath, if you're nosy", () => {
    const count = bars("dead-light").length;
    for (let i = 0; i < 3; i++) {
      fireEvent.click(bars("dead-light")[1]);
      expect(bars("dead-light")).toHaveLength(count);
    }
    fireEvent.click(bars("dead-light")[1]);
    expect(bars("dead-light")).toHaveLength(count - 1);
    expect(operation("dead-light").getByText(/nosy/)).toHaveAttribute(
      "aria-hidden",
      "false",
    );
  });

  it("never come off what I can't tell you", () => {
    for (const refusal of REFUSALS) {
      fireEvent.click(bars("dead-light")[2]);
      expect(screen.getByText(refusal)).toBeInTheDocument();
    }
    expect(bars("dead-light")).toHaveLength(3);
  });
});

describe("the code", () => {
  it("can be cracked by turning the dial", () => {
    expect(
      screen.queryByText("NATIONWIDE", { selector: ".line-text" }),
    ).toBeNull();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "15" } });
    expect(
      screen.getByText("NATIONWIDE", { selector: ".line-text" }),
    ).toBeVisible();
    expect(screen.getByText("Cracked it.")).toBeVisible();
  });

  it("can be cracked for you", () => {
    fireEvent.click(screen.getByRole("button", { name: "Crack it for me" }));
    expect(screen.getByText("Cracked it.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Scramble it again" }));
    expect(screen.getByText(/This part's in code/)).toBeVisible();
  });
});

describe("the forgery", () => {
  const type = (value: string) =>
    fireEvent.change(screen.getByLabelText(/Now say it your way/), {
      target: { value },
    });

  it("is caught, suspicious or clean", () => {
    type(ORIGINAL);
    expect(screen.getByText("100% copied.")).toBeVisible();
    expect(screen.getByText(/Caught/)).toBeVisible();
    type("I built software to spot cheats");
    expect(screen.getByText(/Suspicious/)).toBeVisible();
    type("My software spots cheats");
    expect(screen.getByText(/Clean/)).toBeVisible();
    type("Hello");
    expect(screen.getByText(/not enough to go on/)).toBeVisible();
  });
});

describe("burning it", () => {
  it("leaves one thing to do, and can be undone", () => {
    fireEvent.click(screen.getByRole("button", { name: "Burn it" }));
    const burnt = within(screen.getByRole("dialog"));
    const way = burnt.getByRole("link", { name: "Get in touch" });
    expect(way).toHaveAttribute("href", "/contact");
    expect(way).toHaveFocus();
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });
});
