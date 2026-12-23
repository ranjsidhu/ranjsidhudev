/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HiringDesk from "@/components/HiringDesk";
import PaintShelf from "@/components/PaintShelf";
import Room from "@/components/Room";

describe("Room", () => {
  it("turns its lights off and on", async () => {
    render(
      <Room id="den" name="Den" floor="1">
        <h2 id="den-title">Den</h2>
      </Room>,
    );
    const room = screen.getByRole("region", { name: "Den" });
    const lights = screen.getByRole("button", { name: "Den lights" });
    await userEvent.click(lights);
    expect(room).toHaveAttribute("data-lit", "false");
    await userEvent.click(lights);
    expect(room).toHaveAttribute("data-lit", "true");
  });
});

describe("HiringDesk", () => {
  it("moves a clicked candidate on one stage", async () => {
    render(<HiringDesk />);
    await userEvent.click(
      screen.getByRole("button", { name: "Move Asha on from Applied" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Asha: Interview");
  });

  it("places everyone, then brings in new candidates", async () => {
    render(<HiringDesk />);
    for (let i = 0; i < 9; i++)
      await userEvent.click(
        screen.getByRole("button", { name: "Move someone along" }),
      );
    await userEvent.click(
      screen.getByRole("button", { name: "Bring in new candidates" }),
    );
    expect(
      screen.getByRole("button", { name: "Move someone along" }),
    ).toBeInTheDocument();
  });
});

describe("PaintShelf", () => {
  it("repaints the building and remembers the choice", async () => {
    render(<PaintShelf />);
    const tin = screen.getByRole("button", { name: "TypeScript" });
    await userEvent.click(tin);
    expect(tin).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.dataset.paint).toBe("typescript");
    expect(localStorage.getItem("building-paint")).toBe("typescript");
  });
});
