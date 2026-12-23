/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import Header from "@/components/Header";

const mockPath = jest.fn();
jest.mock("next/navigation", () => ({ usePathname: () => mockPath() }));

describe("Header", () => {
  it.each([
    ["/projects", "page"],
    ["/projects/stellar-recruitment", "true"],
    ["/about", null],
  ])("on %s marks Projects as %s", (path, current) => {
    mockPath.mockReturnValue(path);
    render(<Header />);
    expect(
      screen
        .getByRole("link", { name: "Projects" })
        .getAttribute("aria-current"),
    ).toBe(current);
  });
});
