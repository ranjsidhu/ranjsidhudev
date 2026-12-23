/**
 * @jest-environment jsdom
 */
import { act, fireEvent, render } from "@testing-library/react";
import LiftDoors from "@/components/LiftDoors";

const mockPush = jest.fn();
const mockRouter = { push: mockPush };
let mockPath = "/";
jest.mock("next/navigation", () => ({
  usePathname: () => mockPath,
  useRouter: () => mockRouter,
}));

const page = () => (
  <>
    <a href="/about">About</a>
    <a href="#here">Same page</a>
    <a href="https://example.com/">Elsewhere</a>
    <a href="/projects" target="_blank" rel="noopener">
      New tab
    </a>
    <LiftDoors />
  </>
);
const doors = () => document.querySelector(".lift");
const setReducedMotion = (matches: boolean) => {
  window.matchMedia = jest.fn().mockReturnValue({ matches });
};

beforeEach(() => {
  jest.useFakeTimers();
  mockPath = "/";
  setReducedMotion(false);
});
afterEach(() => jest.useRealTimers());

describe("LiftDoors", () => {
  it("closes, navigates, then opens on the new floor", () => {
    const { getByText, rerender } = render(page());
    expect(fireEvent.click(getByText("About"))).toBe(false);
    expect(doors()).toHaveAttribute("data-phase", "closing");
    expect(doors()).toHaveTextContent("2");
    expect(mockPush).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(420));
    expect(mockPush).toHaveBeenCalledWith("/about");

    mockPath = "/about";
    rerender(page());
    expect(doors()).toHaveAttribute("data-phase", "opening");
    act(() => jest.advanceTimersByTime(600));
    expect(doors()).toBeNull();
  });

  it("opens again if the page never arrives", () => {
    const { getByText } = render(page());
    fireEvent.click(getByText("About"));
    act(() => jest.advanceTimersByTime(6000));
    expect(doors()).toHaveAttribute("data-phase", "opening");
  });

  it.each(["Same page", "Elsewhere", "New tab"])(
    "leaves the %s link alone",
    (name) => {
      const { getByText } = render(page());
      const link = getByText(name);
      // jsdom can't navigate, so stop it after our listener has run.
      link.addEventListener("click", (event) => event.preventDefault());
      fireEvent.click(link);
      expect(doors()).toBeNull();
    },
  );

  it("leaves modified clicks and reduced-motion visitors alone", () => {
    const { getByText } = render(page());
    const link = getByText("About");
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link, { metaKey: true });
    expect(doors()).toBeNull();
    setReducedMotion(true);
    fireEvent.click(link);
    expect(doors()).toBeNull();
  });
});
