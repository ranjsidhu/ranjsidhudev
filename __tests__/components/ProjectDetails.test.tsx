/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import ProjectDetails from "@/components/ProjectDetails";
import { PROJECTS } from "@/constants";

const [first, second] = PROJECTS;
const props = {
  tagline: "A tagline",
  description: "What was built",
  benefits: ["Benefit one", "Benefit two"],
  work: "How it was built",
};

describe("ProjectDetails", () => {
  beforeEach(() => {
    render(
      <ProjectDetails slug={first.slug} {...props}>
        <p>The room</p>
      </ProjectDetails>,
    );
  });

  it("shows the project's title, room and case study", () => {
    expect(
      screen.getByRole("heading", { level: 1, name: first.title }),
    ).toBeInTheDocument();
    for (const text of [
      props.tagline,
      props.description,
      props.work,
      "The room",
      ...props.benefits,
    ])
      expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("opens the live site in a new tab safely", () => {
    const link = screen.getByRole("link", { name: /visit the live site/i });
    expect(link).toHaveAttribute("href", first.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("links to the neighbouring project and back to the corridor", () => {
    expect(screen.getByRole("link", { name: /next door/i })).toHaveAttribute(
      "href",
      `/projects/${second.slug}`,
    );
    expect(screen.getByRole("link", { name: /back to/i })).toHaveAttribute(
      "href",
      "/projects",
    );
  });
});
