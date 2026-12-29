import Link from "next/link";
import { Dossier } from "@/components";
import { PROJECTS } from "@/constants";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ path: "/" });

export default function Home() {
  return (
    <>
      <Dossier />
      <section className="own-work" data-stop aria-labelledby="own-title">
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
