import Link from "next/link";
import { PROJECTS } from "@/constants";
import { projectJsonLd } from "@/lib/seo";
import type { ProjectDetailsProps } from "@/types";
import JsonLd from "./JsonLd";

export default function ProjectDetails({
  slug,
  tagline,
  description,
  benefits,
  work,
}: ProjectDetailsProps) {
  const index = PROJECTS.findIndex((project) => project.slug === slug);
  const project = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <article className="case" data-project={slug}>
      <JsonLd data={projectJsonLd(slug, project.title)} />
      <header>
        <h1>{project.title}</h1>
        <p>{tagline}</p>
        <a
          className="button"
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit the live site
        </a>
      </header>
      <div className="case-body">
        <section>
          <h2>What I built</h2>
          <p>{description}</p>
        </section>
        <section>
          <h2>What it does for them</h2>
          <ul>
            {benefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>How I worked</h2>
          <p>{work}</p>
        </section>
        <section>
          <h2>Made with</h2>
          <p>{project.tech.join(", ")}</p>
        </section>
      </div>
      <nav className="case-next" aria-label="More projects">
        <Link href={`/projects/${next.slug}`}>Next: {next.title}</Link>
        <Link href="/projects">Back to all projects</Link>
      </nav>
    </article>
  );
}
