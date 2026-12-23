import type { Metadata } from "next";
import Link from "next/link";
import { Person } from "@/components";
import { PROJECTS } from "@/constants";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore my portfolio of bespoke web solutions and software projects, including recruitment systems and educational platforms.",
  openGraph: {
    title: "Projects | Ranj Sidhu",
    description:
      "Featured projects including Stellar Recruitment and Tutoring To Success, showcasing expertise in custom web development and software solutions.",
  },
};

export default function ProjectsPage() {
  return (
    <div className="corridor">
      <header className="corridor-head">
        <h1>Every door here is open</h1>
        <p>
          Each one leads to a real product, built from scratch and live today.
        </p>
      </header>

      <ul className="doors">
        {PROJECTS.map((project, i) => (
          <li key={project.slug} className={`doorway doorway-${project.slug}`}>
            <Link href={`/projects/${project.slug}`} className="door-frame">
              <span className="door-room" aria-hidden="true">
                <Person look={i * 4} />
                <Person look={i * 4 + 1} />
              </span>
              <span className="door" aria-hidden="true">
                <span className="door-number">{project.door}</span>
              </span>
              <span className="door-name">{project.title}</span>
            </Link>
            <div className="door-notes">
              <p>{project.summary}</p>
              <ul>
                {project.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <a href={project.url} target="_blank" rel="noopener noreferrer">
                Visit the live site
                <span className="sr-only"> for {project.title}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
