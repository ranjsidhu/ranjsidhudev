import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components";
import { pageMetadata, profileJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Ranj Sidhu, Tech Lead at IBM",
  description:
    "Ranj Sidhu joined IBM as a degree apprentice in 2022, graduated from the University of Exeter with a first, and is now a tech lead on public sector AI projects.",
  absolute: true,
});

export default function AboutPage() {
  return (
    <div className="about">
      <JsonLd data={profileJsonLd} />
      <h1>I&apos;m Ranj Sidhu, a tech lead at IBM</h1>
      <div className="about-body">
        <div className="about-logo">
          {" "}
          <Image
            src="/colournobg.png"
            alt="Ranj Sidhu's logo: a handwritten R in a brushed circle"
            width={280}
            height={285}
            priority
          />
        </div>
        <div>
          <p>
            I joined IBM in 2022, straight out of sixth form. Since then
            I&apos;ve worked on multi-million pound public sector projects,
            including{" "}
            <Link href="/projects/generative-ai-chatbot">
              the first successful public sector implementation of generative AI
              for internal use
            </Link>
            . I&apos;m SC cleared.
          </p>
          <p>
            I was a degree apprentice from September 2022 to July 2026, when I
            graduated from the University of Exeter with a first class BSc
            (Hons) in Digital and Technology Solutions, specialising in software
            engineering.
          </p>
          <p>
            I&apos;ve spent most of my time building: interfaces, Python
            microservices, deployment and machine learning pipelines. Now I also
            lead, across development, QA, DevOps and data science.
          </p>
          <h2>What I build with</h2>
          <p>
            Mostly Python and TypeScript: FastAPI and Flask on the back end,
            Next.js on the front, PostgreSQL underneath, and Kubernetes and
            Terraform to run it all on AWS and Azure.
          </p>
          <p>
            Outside IBM, I&apos;ve designed and built{" "}
            <Link href="/projects/stellar-recruitment">
              a recruitment system for Stellar Recruitment
            </Link>{" "}
            and{" "}
            <Link href="/projects/tutoring-to-success">
              a website for Tutoring To Success
            </Link>
            .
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
            <Link href="/">Open my file</Link>, or{" "}
            <Link href="/contact">write to me</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
