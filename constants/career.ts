import type { CareerEntry, Idea, Lens } from "@/types";

/**
 * The text the site analyses, newest first.
 *
 * Mark-up inside `text`: `{idea|phrase}` files a phrase under one of IDEAS,
 * and `{redacted|phrase}` prints a black bar. Never put a real client detail
 * inside a redaction: write filler, because the source is public.
 */
const CAREER: CareerEntry[] = [
  {
    id: "plagiarism",
    title: "Plagiarism detection platform",
    dates: "September 2026 to now",
    role: "Tech lead",
    text: [
      "A platform for the public sector that {language|detects plagiarism} using lexical, semantic and discrepancy analysis. I joined as a senior software engineer, {systems|built out the microservices}, most of them in Python, and made {systems|architecture and system design decisions} as a developer on the team.",
      "In December 2026 I became tech lead. I went from completely hands-on to a mix: {people|managing QA, DevOps, development and data science}, {people|unblocking the team}, {people|working with stakeholders}, and {systems|reshaping the design} as the project evolves.",
    ],
    tech: [
      "Python",
      "FastAPI",
      "uv",
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Kubernetes",
      "Terraform",
      "AWS",
    ],
    changes: [
      { from: "Senior software engineer", to: "Tech lead" },
      { from: "Sole developer", to: "Leading four disciplines" },
      { from: "Azure", to: "AWS" },
    ],
  },
  {
    id: "degree",
    title: "BSc (Hons) Digital and Technology Solutions",
    dates: "Graduated July 2026",
    role: "First class, University of Exeter",
    text: [
      "I specialised in software engineering, and {delivery|finished with a first} while working at IBM. When I became the only developer on the chatbot, I {delivery|still had a whole degree to balance}.",
    ],
    tech: [],
    changes: [{ from: "Work or university", to: "Both at once" }],
  },
  {
    id: "chatbot",
    title: "Generative AI chatbot",
    dates: "April 2024 to September 2026",
    role: "Junior developer, then senior software engineer",
    text: [
      "The first successful public sector implementation of {language|generative AI for internal use}. I joined at the very beginning as a junior developer and {delivery|saw it out to nationwide delivery}.",
      "I built the UI, {systems|designed the database}, {people|informed decisions with the data scientists} on a backend written entirely in Python, and wrote the {systems|CI/CD pipelines for deployment}. Together we integrated the {systems|machine learning pipelines} for {language|the documents our LLM was trained on}.",
      "From December 2024 I was {delivery|the sole developer on the project}, and I left it as a senior software engineer.",
    ],
    tech: [
      "Python",
      "Flask",
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "SQLAlchemy",
      "Kubernetes",
      "Terraform",
      "Azure",
    ],
    changes: [
      { from: "Junior developer", to: "Senior software engineer" },
      { from: "12-week proofs of concept", to: "Nationwide delivery" },
    ],
  },
  {
    id: "lighthouse",
    title: "Generative AI Lighthouse, Centre of Excellence",
    dates: "October 2023 to April 2024",
    role: "Developer, degree apprentice",
    text: [
      "A proof of concept workshop. {delivery|Each build took 12 weeks} and {people|showed a public sector client} which business processes could be improved with AI, and not only {language|generative AI}.",
      "The processes we looked at were {redacted|nice try, though} and {redacted|not this one either}. That is as much as I can say in public.",
    ],
    tech: [],
    changes: [
      { from: "One tool", to: "A new build every 12 weeks" },
      { from: "Internal work", to: "A public sector client" },
    ],
  },
  {
    id: "cv-generator",
    title: "CV generator",
    dates: "September 2022 to October 2023",
    role: "Degree apprentice",
    text: [
      "I joined IBM as a degree apprentice, straight out of sixth form. My first project was {language|a tool that generates CVs}, built for internal use.",
    ],
    tech: [],
    changes: [{ from: "Sixth form", to: "IBM" }],
  },
];

const IDEAS: Idea[] = [
  { id: "systems", label: "Designing how things fit together" },
  { id: "people", label: "Working through other people" },
  { id: "delivery", label: "Seeing it through" },
  { id: "language", label: "Teaching software to read and write" },
];

const LENSES: { id: Lens; label: string; title: string; summary: string }[] = [
  {
    id: "plain",
    label: "Plain",
    title: "Four years at IBM, and a degree",
    summary:
      "Mostly public sector work, and I'm SC cleared. Pick a lens to see what is underneath the text.",
  },
  {
    id: "lexical",
    label: "Lexical",
    title: "Same words",
    summary:
      "Words that turn up in more than one chapter. Pick one to trace it.",
  },
  {
    id: "semantic",
    label: "Semantic",
    title: "Same ideas",
    summary:
      "Different words that mean the same thing. I grouped these by hand. Pick an idea to follow it.",
  },
  {
    id: "discrepancy",
    label: "Discrepancy",
    title: "What doesn't match",
    summary:
      "Every place the story stops agreeing with its earlier self. In a career, that's the good part.",
  },
];

export { CAREER, IDEAS, LENSES };
