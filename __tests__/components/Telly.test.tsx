/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import Telly from "@/components/telly/Telly";
import { LIGHTHOUSE_LINES, PARADE, QUIZ, SHOUTS, SHOWS } from "@/constants";

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));
const watch = (channel: number) =>
  fireEvent.keyDown(window, { key: String(channel) });
const HAT_NAMES = ["UI", "Database", "Deployments", "ML pipelines"];

let reduced = false;
beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2027, 5, 1));
  window.matchMedia = (() => ({
    matches: reduced,
  })) as unknown as typeof window.matchMedia;
  render(<Telly />);
});
afterEach(() => {
  reduced = false;
  jest.useRealTimers();
});

describe("Telly", () => {
  it("says who I am and opens on the news", () => {
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Channel Ranj",
    );
    expect(
      screen.getByText(/I'm Ranj Sidhu, a tech lead at IBM/),
    ).toBeVisible();
    expect(screen.getByLabelText("Channel")).toHaveTextContent("1");
  });

  it.each(SHOWS.map((show, i) => [i + 1, show.name, show] as const))(
    "shows channel %i, %s, with what the job really was",
    (channel, name, { text }) => {
      fireEvent.click(button(new RegExp(name)));
      expect(screen.getByLabelText("Channel")).toHaveTextContent(
        String(channel),
      );
      expect(screen.getByText(text)).toBeVisible();
    },
  );

  it("goes round from the last channel to the first", () => {
    press("Channel down");
    expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute(
      "href",
      "/contact",
    );
    press("Watch it again");
    expect(screen.getByLabelText("Channel")).toHaveTextContent("1");
  });

  it("doesn't change channel while someone's typing", () => {
    fireEvent.keyDown(screen.getByLabelText(/autocue/), { key: "4" });
    expect(screen.getByLabelText("Channel")).toHaveTextContent("1");
  });

  it("loses its picture on the third change, and a whack brings it back", () => {
    for (const channel of [2, 3]) watch(channel);
    expect(screen.queryByText(/Whack it!/)).toBeNull();
    watch(4);
    expect(screen.getByText(/Whack it!/)).toBeVisible();
    press("Whack it");
    expect(screen.queryByText(/Whack it!/)).toBeNull();
  });

  it("gets its picture back by itself in the end", () => {
    for (const channel of [2, 3, 4]) watch(channel);
    wait(6100);
    expect(screen.queryByText(/Whack it!/)).toBeNull();
  });

  it("reads out whatever's on the autocue", () => {
    fireEvent.change(screen.getByLabelText(/autocue/), {
      target: { value: "geese are great" },
    });
    press("Read it");
    for (let i = 0; i < 4; i++) wait(310);
    expect(screen.getByText("geese are great")).toBeVisible();
  });

  it("stays on the same game when it's whacked", () => {
    watch(2);
    press("Pull the lever");
    press("Whack it");
    expect(button("Another one!")).toBeVisible();
  });
});

describe("the lighthouse", () => {
  const speak = (line: string) => {
    for (let i = 0; i < line.split(" ").length; i++) wait(240);
  };

  it("keeps the secret when it's bleeped in time", () => {
    watch(3);
    press("Go live");
    for (const { line } of LIGHTHOUSE_LINES) {
      speak(line);
      press("BLEEP");
      expect(screen.getByText(/Oh, very good/)).toBeVisible();
      wait(2000);
    }
    expect(screen.getByText(/not one leak/)).toBeVisible();
  });

  it("cuts out rather than leak, and never says it", () => {
    watch(3);
    press("Go live");
    speak(LIGHTHOUSE_LINES[0].line);
    wait(1600);
    expect(screen.getByText(/lost the lighthouse/)).toBeVisible();
  });

  it("teases you for bleeping too soon", () => {
    watch(3);
    press("Go live");
    press("BLEEP");
    expect(screen.getByText(/You bleeped "week"/)).toBeVisible();
  });
});

describe("Everybody Is Ranj", () => {
  it("goes nationwide once every hat's been worn", () => {
    watch(4);
    press("Start the day");
    for (const { hat } of SHOUTS) {
      press(HAT_NAMES[(hat + 1) % 4]);
      expect(screen.getByText(/Wrong hat!/)).toBeVisible();
      press(HAT_NAMES[hat]);
      wait(800);
    }
    expect(screen.getByText(/It's nationwide!/)).toBeVisible();
  });

  it("nags if nobody turns up", () => {
    watch(4);
    press("Start the day");
    wait(5600);
    expect(screen.getByText(/They're still waiting!/)).toBeVisible();
  });
});

describe("the quiz", () => {
  it("gives a first for four out of four", () => {
    watch(5);
    for (const { answers, right } of QUIZ) {
      press(answers[right]);
      wait(2000);
    }
    expect(screen.getByText(/A first! Same as me/)).toBeVisible();
  });

  it("marks wrong answers wrong", () => {
    watch(5);
    for (const { answers, right } of QUIZ) {
      press(answers[(right + 1) % 4]);
      expect(screen.getByText(`No. It's "${answers[right]}".`)).toBeVisible();
      wait(2000);
    }
    expect(screen.getByText(/^Zero/)).toBeVisible();
  });
});

describe("the line-up", () => {
  it("catches the copy with all three checks", () => {
    watch(6);
    for (const { check, suspects, guilty, verdict } of PARADE) {
      expect(screen.getByText(`${check} check`)).toBeVisible();
      press(`${((guilty + 1) % 4) + 1}. ${suspects[(guilty + 1) % 4]}`);
      expect(screen.getByText(/Not that one/)).toBeVisible();
      press(`${guilty + 1}. ${suspects[guilty]}`);
      expect(screen.getByText(verdict)).toBeVisible();
      press(/Next line-up|Close the case/);
    }
    expect(screen.getByText(/all the same goose/)).toBeVisible();
  });
});

describe("the choir", () => {
  it("sings for as long as you hold it, and does a whole number", () => {
    watch(7);
    const dev = button("Dev");
    fireEvent.pointerDown(dev);
    expect(screen.getByText("Higher up, higher note.")).toBeVisible();
    fireEvent.pointerUp(dev);
    press("Let them do Ode to Joy");
    expect(screen.getByText(/arranged for four geese/)).toBeVisible();
    for (let i = 0; i < 32; i++) wait(600);
    expect(button("Let them do Ode to Joy")).toBeVisible();
  });
});

describe("with motion turned down", () => {
  beforeAll(() => {
    reduced = true;
  });

  it("holds still and never loses its picture", () => {
    for (const channel of [2, 3, 4]) watch(channel);
    expect(screen.queryByText(/Whack it!/)).toBeNull();
    expect(button("Start moving")).toBeVisible();
    press("Start the day");
    wait(20000);
    expect(screen.queryByText(/still waiting/)).toBeNull();
  });
});
