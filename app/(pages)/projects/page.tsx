import type { Metadata } from "next";
import Link from "next/link";
import { CAREER, PROJECTS } from "@/constants";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Public sector AI platforms at IBM and client websites, built by Ranj Sidhu.",
  openGraph: {
    title: "Projects | Ranj Sidhu",
    description:
      "Public sector AI platforms at IBM and client websites, built by Ranj Sidhu.",
  },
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
                <Link href={`/#${id}`}>{title}</Link>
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
