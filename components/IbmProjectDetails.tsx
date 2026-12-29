import Link from "next/link";
import { CAREER, IBM_PROJECTS } from "@/constants";
import { projectJsonLd } from "@/lib/seo";
import JsonLd from "./JsonLd";

export default function IbmProjectDetails({ slug }: { slug: string }) {
  const index = IBM_PROJECTS.findIndex((project) => project.slug === slug);
  const { job, title, tagline, sections } = IBM_PROJECTS[index];
  const next = IBM_PROJECTS[(index + 1) % IBM_PROJECTS.length];
  const entry = CAREER.find(({ id }) => id === job);

  return (
    <article className="case">
      <JsonLd data={projectJsonLd(slug, title)} />
      <header>
        <h1>{title}</h1>
        <p>{tagline}</p>
      </header>
      <div className="case-body">
        {sections.map(({ title: heading, text, items, link }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            {text?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {items && (
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {link && (
              <p>
                <Link href={link.href}>{link.label}</Link>
              </p>
            )}
          </section>
        ))}
        <section>
          <h2>My role</h2>
          <p>{entry?.role}, at IBM</p>
          <p>{entry?.dates}</p>
        </section>
        <section>
          <h2>Made with</h2>
          <p>{entry?.tech.join(", ")}</p>
        </section>
      </div>
      <nav className="case-next" aria-label="More projects">
        <Link href={`/projects/${next.slug}`}>Next: {next.title}</Link>
        <Link href="/projects">Back to all projects</Link>
      </nav>
    </article>
  );
}
