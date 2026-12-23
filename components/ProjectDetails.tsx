import Link from "next/link";
import { PROJECTS } from "@/constants";
import type { ProjectDetailsProps } from "@/types";

/** A case study: the project's room, then the plans it was built from. */
export default function ProjectDetails({
  slug,
  tagline,
  description,
  benefits,
  work,
  children,
}: ProjectDetailsProps) {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const project = PROJECTS[index];
  const neighbour = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <article className={`case case-${slug}`}>
      <header className="case-room">
        <div className="case-title">
          <h1>{project.title}</h1>
          <p>{tagline}</p>
          <a
            className="btn btn-sun"
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit the live site
          </a>
        </div>
        {children}
      </header>

      <div className="plans">
        <div className="plans-sheet">
          <section className="plans-brief">
            <h2>What I built</h2>
            <p>{description}</p>
          </section>
          <section className="plans-benefits">
            <h2>What it does for them</h2>
            <ul>
              {benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </section>
          <section className="plans-work">
            <h2>How I worked</h2>
            <p>{work}</p>
          </section>
          <dl className="plans-block">
            <div>
              <dt>Room</dt>
              <dd>{project.door}</dd>
            </div>
            <div>
              <dt>Materials</dt>
              <dd>{project.tech.join(", ")}</dd>
            </div>
            <div>
              <dt>Drawn by</dt>
              <dd>Ranj Sidhu</dd>
            </div>
          </dl>
        </div>
      </div>

      <nav className="next-door" aria-label="More projects">
        <Link href={`/projects/${neighbour.slug}`}>
          Next door: {neighbour.title}
        </Link>
        <Link href="/projects">Back to the corridor</Link>
      </nav>
    </article>
  );
}
