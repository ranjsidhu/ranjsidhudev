import type { IbmProject } from "@/types";

/**
 * The IBM projects with a page of their own. Dates, role and tech come from
 * the career entry named by `job`. The client isn't named here either, and
 * nothing goes in that isn't already public elsewhere on the site.
 */
const IBM_PROJECTS: IbmProject[] = [
  {
    slug: "generative-ai-chatbot",
    job: "chatbot",
    title: "Generative AI chatbot",
    tagline:
      "The first successful public sector implementation of generative AI for internal use, from its first days to nationwide delivery.",
    sections: [
      {
        title: "The project",
        text: [
          "A generative AI chatbot for internal use in the public sector. I can't name the client, but I can tell you what I did.",
          "I joined at the very beginning, in April 2024, and stayed until September 2026. By then it had been delivered nationwide.",
        ],
      },
      {
        title: "What I built",
        items: [
          "The user interface",
          "The database design",
          "The CI/CD pipelines that deploy it",
          "With the team, the machine learning pipelines for the documents our LLM was trained on",
        ],
      },
      {
        title: "Working with data science",
        text: [
          "The backend was written entirely in Python. I worked with the data scientists on it and helped shape the decisions behind it.",
        ],
      },
      {
        title: "Becoming the only developer",
        text: [
          "I started as a junior developer. From December 2024 I was the only one on the project, and I still had a whole degree to balance.",
          "I saw it out to nationwide delivery, and left as a senior software engineer.",
        ],
      },
    ],
  },
  {
    slug: "plagiarism-detection",
    job: "plagiarism",
    title: "Plagiarism detection platform",
    tagline:
      "A platform for the public sector that catches copied work, even when the words have changed.",
    sections: [
      {
        title: "The project",
        text: [
          "A platform that detects plagiarism for the public sector. I joined in September 2026 as a senior software engineer, and I've led the team since December 2026.",
        ],
      },
      {
        title: "How it catches copying",
        text: [
          "It uses three kinds of analysis: lexical, semantic and discrepancy. Lexical analysis compares the words themselves. Semantic analysis compares what they mean, so new words alone won't save you.",
        ],
        link: {
          href: "/#copycat",
          label: "Try to get past a small lexical check",
        },
      },
      {
        title: "What I built",
        text: [
          "I built out the microservices, most of them in Python, and made architecture and system design decisions.",
        ],
      },
      {
        title: "Leading the team",
        text: [
          "As tech lead I've gone from completely hands-on to a mix. I manage development, QA, DevOps and data science, and I spend a lot of my time unblocking people.",
          "I also work with stakeholders, and reshape the design as the project evolves.",
        ],
      },
    ],
  },
];

export { IBM_PROJECTS };
