import Link from "next/link";
import { CAREER, IBM_PROJECTS, PROJECTS } from "@/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/projects",
  title: "Projects",
  description:
    "AI platforms for the public sector at IBM, and websites for clients, built by software engineer Ranj Sidhu.",
});

/** Its own page if it has one, or its file on the home page. */
const ibmHref = (id: string) => {
  const page = IBM_PROJECTS.find(({ job }) => job === id);
  return page ? `/projects/${page.slug}` : `/#${id}`;
};

export default function ProjectsPage() {
  return (
    <div className="projects">
      <h1>Projects</h1>
      <section className="projects-ibm" aria-labelledby="ibm-title">
        <h2 id="ibm-title">At IBM</h2>
        <ul>
          {CAREER.filter(({ id }) => id !== "degree").map(
            ({ id, title, dates }) => (
              <li key={id}>
                <Link href={ibmHref(id)}>{title}</Link>
                <span>{dates}</span>
              </li>
            ),
          )}
        </ul>
      </section>
      <section className="projects-own" aria-labelledby="own-title">
        <h2 id="own-title">For my own clients</h2>
        {PROJECTS.map(({ slug, title, summary }) => (
          <Link key={slug} href={`/projects/${slug}`} data-project={slug}>
            <h3>{title}</h3>
            <p>{summary}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
