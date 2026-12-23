/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Compare from "@/components/Compare";

describe("Compare", () => {
  it("marks a pasted text and lists the matches", async () => {
    render(<Compare />);
    await userEvent.click(screen.getByLabelText("Your text"));
    await userEvent.paste("TypeScript and Kafka");

    expect(await screen.findByTitle("TypeScript")).toHaveAttribute(
      "data-verdict",
      "direct",
    );
    expect(screen.getByTitle("Kafka")).toHaveAttribute(
      "data-verdict",
      "missing",
    );
    expect(screen.getByText("No near matches.")).toBeInTheDocument();
  });

  it("fills in a sample and clears it again", async () => {
    render(<Compare />);
    await userEvent.click(screen.getByRole("button", { name: /sample/i }));
    expect(await screen.findByText("On my page too")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /clear/i }));
    expect(screen.getByLabelText("Your text")).toHaveValue("");
    expect(screen.queryByText("On my page too")).not.toBeInTheDocument();
  });
});
