import Link from "next/link";
import { Compare, Hero, LensBar, Reading } from "@/components";
import { PROJECTS } from "@/constants";

export default function Home() {
  return (
    <>
      <div className="lens-reach">
        <Hero />
        <Reading />
        <LensBar />
      </div>
      <Compare />
      <section className="aside-work" aria-labelledby="freelance-title">
        <h2 id="freelance-title">Outside the day job</h2>
        <p>I&apos;ve also designed and built sites for clients of my own.</p>
        <ul>
          {PROJECTS.map(({ slug, title }) => (
            <li key={slug}>
              <Link href={`/projects/${slug}`}>{title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
