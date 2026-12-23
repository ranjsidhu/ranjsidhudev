import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "Ranj Sidhu joined IBM as a degree apprentice in 2022 and is now a tech lead on public sector AI projects.",
  openGraph: {
    title: "About | Ranj Sidhu",
    description:
      "From degree apprentice to tech lead: Ranj Sidhu's background and approach to building software.",
  },
};

export default function AboutPage() {
  return (
    <div className="about">
      <h1>
        I&apos;m Ranj, a <del>degree apprentice</del>{" "}
        <del>junior developer</del> <del>senior software engineer</del>{" "}
        <ins>tech lead</ins>.
      </h1>
      <div className="about-body">
        <Image
          src="/colournobg.png"
          alt="Ranj Sidhu's logo: a handwritten R in a brushed circle"
          width={280}
          height={285}
          priority
        />
        <div>
          <p>
            I joined IBM in 2022, straight out of sixth form. Since then
            I&apos;ve worked on multi-million pound public sector projects,
            including the first successful public sector implementation of
            generative AI for internal use. I&apos;m SC cleared.
          </p>
          <p>
            Most of that was alongside a degree. In July 2026 I graduated from
            the University of Exeter with a first class BSc (Hons) in Digital
            and Technology Solutions, specialising in software engineering.
          </p>
          <p>
            I&apos;ve spent most of my time building: interfaces, Python
            microservices, deployment and machine learning pipelines. Now I also
            lead, across development, QA, DevOps and data science.
          </p>
          <h2>How I like to work</h2>
          <p>
            <strong>Start with the person.</strong> Every feature begins with
            who it&apos;s for and what should be better once it exists.
          </p>
          <p>
            <strong>Know the whole system.</strong> I&apos;ve worked on the
            front end, the back end and the pipelines that ship them, so I can
            help wherever a team is stuck.
          </p>
          <p>
            <strong>Stay until it&apos;s live.</strong> I joined the chatbot
            project at the very beginning and was still there when it went
            nationwide.
          </p>
          <p>
            <Link href="/#text">Read the full story</Link>, or{" "}
            <Link href="/contact">write to me</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
