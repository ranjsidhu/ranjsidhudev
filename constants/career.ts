import type { CareerEntry } from "@/types";

/**
 * My career, newest first. The client isn't named, and a test keeps it that
 * way. `later` is the second half of a longer chapter, with its own scene.
 */
const CAREER: CareerEntry[] = [
  {
    id: "plagiarism",
    title: "Plagiarism detection platform",
    dates: "September 2026 to now",
    role: "Senior software engineer, then tech lead",
    text: [
      "A platform for the public sector that detects plagiarism using lexical, semantic and discrepancy analysis. I joined as a senior software engineer, built out the microservices, most of them in Python, and made architecture and system design decisions.",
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
    later: {
      title: "Now I lead the team",
      dates: "December 2026 to now",
      text: [
        "As tech lead I went from completely hands-on to a mix: managing QA, DevOps, development and data science, unblocking the team, working with stakeholders, and reshaping the design as the project evolves.",
      ],
    },
  },
  {
    id: "degree",
    title: "A first class degree, at the same time",
    dates: "Degree apprentice, September 2022 to July 2026",
    role: "BSc (Hons) Digital and Technology Solutions, University of Exeter",
    text: [
      "I was a degree apprentice from the day I joined IBM until I graduated in July 2026, so nearly all the work so far happened alongside a degree. I specialised in software engineering and finished with a first. When I became the only developer on the chatbot, I still had a whole degree to balance.",
    ],
    tech: [],
  },
  {
    id: "chatbot",
    title: "Generative AI chatbot",
    dates: "April 2024 to September 2026",
    role: "Junior developer, then senior software engineer",
    text: [
      "I joined at the very beginning as a junior developer. I built the UI, designed the database, informed decisions with the data scientists on a backend written entirely in Python, and wrote the CI/CD pipelines for deployment.",
      "Together we integrated the machine learning pipelines for the documents our LLM was trained on.",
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
    later: {
      title: "Then it went nationwide",
      dates: "Sole developer from December 2024",
      text: [
        "It was the first successful public sector implementation of generative AI for internal use, and I saw it out to nationwide delivery. I left the project as a senior software engineer.",
      ],
    },
  },
  {
    id: "lighthouse",
    title: "Generative AI Lighthouse, Centre of Excellence",
    dates: "October 2023 to April 2024",
    role: "Developer, degree apprentice",
    text: [
      "A proof of concept workshop. Each build took 12 weeks and showed a public sector client which business processes could be improved with AI, and not only generative AI.",
      "I can't say which processes we looked at, so those notes are covered up.",
    ],
    tech: [],
  },
  {
    id: "cv-generator",
    title: "CV generator",
    dates: "September 2022 to October 2023",
    role: "My first project as a degree apprentice",
    text: [
      "I joined IBM as a degree apprentice, straight out of sixth form. This was a tool that generates CVs, built for internal use.",
    ],
    tech: [],
  },
];

export { CAREER };
