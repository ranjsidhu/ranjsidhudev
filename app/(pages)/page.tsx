import Link from "next/link";
import { Zoom } from "@/components";
import { PROJECTS } from "@/constants";

export default function Home() {
  return (
    <>
      <Zoom />
      <section className="own-work" aria-labelledby="own-title">
        <h2 id="own-title">Outside the day job</h2>
        <p>I&apos;ve also designed and built sites for clients of my own.</p>
        <ul>
          {PROJECTS.map(({ slug, title }) => (
            <li key={slug} data-project={slug}>
              <Link href={`/projects/${slug}`}>{title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
