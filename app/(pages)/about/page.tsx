import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PaintShelf, Person } from "@/components";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Ranj Sidhu, a software engineer specialising in user-centric web development with expertise in Next.js, React, and TypeScript.",
  openGraph: {
    title: "About | Ranj Sidhu",
    description:
      "Discover more about Ranj Sidhu's background, skills, and approach to software development.",
  },
};

const FRAMES = [
  {
    title: "Start with the person",
    text: "Every feature begins with who it's for and what should be better once it exists. If it doesn't solve a real problem, it doesn't get built.",
  },
  {
    title: "Know the whole building",
    text: "React and Next.js where people can see, Node.js and PostgreSQL behind the walls. I'm comfortable on either side.",
  },
  {
    title: "Hand over the keys",
    text: "Design, architecture, deployment, monitoring. I stay until it's running and people are using it.",
  },
];

export default function AboutPage() {
  return (
    <div className="studio">
      <div className="gallery">
        <header className="gallery-intro">
          <h1>I&apos;m Ranj, and I build for the web</h1>
          <p>
            I&apos;m a full-stack software engineer based in the UK. I care
            about craft, clean code, and calm, reliable delivery, and I make
            things that are accessible, fast and easy to look after.
          </p>
        </header>
        <figure className="frame frame-logo">
          <Image
            src="/colournobg.png"
            alt="Ranj Sidhu's logo: a handwritten R in a brushed circle"
            width={280}
            height={285}
            priority
          />
        </figure>
        <div className="studio-window" aria-hidden="true">
          <span />
        </div>
        {FRAMES.map((frame) => (
          <section key={frame.title} className="frame">
            <h2>{frame.title}</h2>
            <p>{frame.text}</p>
          </section>
        ))}
      </div>

      <div className="studio-floor" aria-hidden="true">
        <svg className="desk" viewBox="0 0 520 260" aria-hidden="true">
          <path fill="#8a4120" d="M20 120h480v16H20Z" />
          <path fill="#1d1813" d="M50 136h12v124H50ZM458 136h12v124h-12Z" />
          <path fill="#a9562b" d="M340 136h104v84H340Z" />
          <path fill="#ffc72c" d="M380 160h24v6h-24ZM380 196h24v6h-24Z" />
          <path
            fill="#1d1813"
            d="M150 10h180v92H150ZM226 102h28v12h24v6h-76v-6h24Z"
          />
          <path fill="#fff3dc" d="M160 20h160v72H160Z" />
          <path fill="#e5432d" d="M172 32h64v48h-64Z" />
          <path
            stroke="#1d1813"
            strokeWidth="5"
            d="M250 38h56M250 52h40M250 66h48"
          />
          <path fill="#f08fae" d="M380 92h28v28h-28ZM408 98h10v14h-10Z" />
          <path fill="#ffc72c" d="m60 60 44-26 22 38-20 12Z" />
          <path
            stroke="#1d1813"
            strokeWidth="6"
            fill="none"
            d="M94 116 62 74l32-26"
          />
        </svg>
        <Person look={2} />
        <svg className="plant" viewBox="0 0 160 260" aria-hidden="true">
          <path
            fill="#3f7a3c"
            d="M78 170C20 150 6 100 14 66c40 14 60 50 66 90C70 90 78 40 104 10c26 40 14 100-14 150 12-34 34-52 60-56 0 40-30 64-64 70Z"
          />
          <path fill="#e5432d" d="M40 170h80l-10 90H50Z" />
          <path fill="#b8321f" d="M94 170h26l-10 90H88Z" />
        </svg>
      </div>

      <section className="studio-paint" aria-labelledby="paint-title">
        <h2 id="paint-title">On my shelves</h2>
        <PaintShelf />
        <p>
          Pick a tin and the building gets repainted.{" "}
          <Link href="/">Go and see it.</Link>
        </p>
      </section>
    </div>
  );
}
