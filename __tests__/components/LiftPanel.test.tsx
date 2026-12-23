/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LiftPanel from "@/components/LiftPanel";
import { navLinks } from "@/constants";

const mockPathname = jest.fn();
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname() }));

beforeEach(() => {
  mockPathname.mockReturnValue("/");
  document.documentElement.dataset.time = "day";
});

describe("LiftPanel", () => {
  it("links to every floor and marks only the current page", () => {
    render(<LiftPanel />);
    for (const { label, href } of navLinks) {
      const link = screen.getByRole("link", { name: label });
      expect(link).toHaveAttribute("href", href);
      expect(link.getAttribute("aria-current")).toBe(
        href === "/" ? "page" : null,
      );
    }
  });

  it("keeps Projects lit inside a case study", () => {
    mockPathname.mockReturnValue("/projects/stellar-recruitment");
    render(<LiftPanel />);
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("switches between day and night", async () => {
    render(<LiftPanel />);
    const button = screen.getByRole("button", { name: "Night time" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.time).toBe("night");
  });
});
