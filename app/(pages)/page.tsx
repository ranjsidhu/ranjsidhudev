import Link from "next/link";
import { Beast } from "@/components";
import { CAREER, PROJECTS } from "@/constants";

export default function Home() {
  return (
    <>
      <Beast />
      <section className="record" id="record" aria-labelledby="record-title">
        <h2 id="record-title">Without the hair</h2>
        <p>
          The same career, written down. I&apos;m SC cleared, too, which it
          can&apos;t spell.
        </p>
        {CAREER.map(({ id, title, dates, role, text, tech, later }) => (
          <article key={id} id={id}>
            <div>
              <h3>{title}</h3>
              <p>{role}</p>
              <p>{dates}</p>
            </div>
            <div>
              {text.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {later && (
                <>
                  <h4>{later.title}</h4>
                  <p>{later.dates}</p>
                  {later.text.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </>
              )}
              {tech.length > 0 && (
                <p>
                  <strong>Built with</strong> {tech.join(", ")}
                </p>
              )}
            </div>
          </article>
        ))}
      </section>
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
