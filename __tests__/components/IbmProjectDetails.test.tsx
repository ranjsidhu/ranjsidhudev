/**
 * @jest-environment jsdom
 */
import { render, screen } from "@testing-library/react";
import IbmProjectDetails from "@/components/IbmProjectDetails";
import { CAREER, IBM_PROJECTS } from "@/constants";

describe.each(IBM_PROJECTS)("IbmProjectDetails for $slug", (project) => {
  beforeEach(() => {
    render(<IbmProjectDetails slug={project.slug} />);
  });

  it("shows every section, with the dates and tech from the career", () => {
    expect(
      screen.getByRole("heading", { level: 1, name: project.title }),
    ).toBeInTheDocument();
    for (const { title } of project.sections)
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    const job = CAREER.find(({ id }) => id === project.job);
    expect(screen.getByText(job?.dates as string)).toBeInTheDocument();
    expect(
      screen.getByText(job?.tech.join(", ") as string),
    ).toBeInTheDocument();
  });

  it("links to the other project and back to the list", () => {
    const other = IBM_PROJECTS.find(({ slug }) => slug !== project.slug);
    expect(screen.getByRole("link", { name: /^next:/i })).toHaveAttribute(
      "href",
      `/projects/${other?.slug}`,
    );
    expect(screen.getByRole("link", { name: /back to/i })).toHaveAttribute(
      "href",
      "/projects",
    );
  });
});
