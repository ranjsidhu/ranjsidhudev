import type { Food } from "@/types";

/** What the creature eats, in the order I did it. */
const FOODS: Food[] = [
  {
    id: "cv",
    label: "A CV",
    art: [
      ["M18 6H66L84 24V94H18Z", "#fffbe9"],
      ["M66 6V24H84Z", "#cfc6ff"],
      ["M28 20h18v20h-18Z", "#ff5d8f"],
      [
        "M28 50h46v6h-46ZM28 62h46v6h-46ZM28 74h30v6h-30ZM52 32h22v6h-22Z",
        "#170b2e",
      ],
    ],
    title: "It grew up on CVs",
    dates: "September 2022 to October 2023",
    text: "I joined IBM as a degree apprentice, straight out of sixth form. My first project was a tool that generates CVs, for internal use.",
    says: "I'm employable now. Want a CV?",
    action: "Make another CV",
  },
  {
    id: "lamp",
    label: "A lighthouse",
    art: [
      ["M36 34H64L74 94H26Z", "#fffbe9"],
      ["M33.500 49H66.500L69 64H31ZM28.500 79H71.500L74 94H26Z", "#ff3b4e"],
      ["M36 16H64V34H36Z", "#ffd21f"],
      ["M30 30H70V37H30ZM50 2L70 17H30Z", "#170b2e"],
    ],
    title: "It got 12 weeks and a light",
    dates: "October 2023 to April 2024",
    text: "Next was the Generative AI Lighthouse, a Centre of Excellence. In 12 weeks, each build showed a public sector client a business process AI could improve. Point the lamp around and you'll see how much I'm allowed to say.",
    says: "Who turned the lights off?",
    action: "Flick the light switch",
  },
  {
    id: "chat",
    label: "A chatbot",
    art: [
      ["M10 14H90V70H46L24 92V70H10Z", "#19c37d"],
      ["M28 36h12v12h-12ZM44 36h12v12h-12ZM60 36h12v12h-12Z", "#fffbe9"],
    ],
    title: "It learned to talk",
    dates: "April 2024 to September 2026",
    text: "I joined the chatbot as a junior developer, became its only developer that December, and saw it out to nationwide delivery. It was the first successful public sector implementation of generative AI for internal use.",
    says: "I can talk! Ask me something.",
  },
  {
    id: "degree",
    label: "A whole degree",
    art: [
      ["M24 48V72Q50 90 76 72V48Z", "#3d2a7a"],
      ["M50 18L98 42L50 66L2 42Z", "#170b2e"],
      ["M84 48h6v28h-6Z", "#ffd21f"],
      ["M80 74h14l3 16h-20Z", "#ff6a13"],
    ],
    title: "It grew a second head",
    dates: "September 2022 to July 2026",
    text: "One head for work, one for university. I was a degree apprentice until July 2026, when I graduated from Exeter with a first in Digital and Technology Solutions, specialising in software engineering.",
    says: "Two heads. One of us has an essay due.",
    action: "Throw the hat",
  },
  {
    id: "copy",
    label: "Someone else's essay",
    art: [
      ["M8 8H62V74H8Z", "#fffbe9"],
      ["M16 20h36v6h-36ZM16 32h36v6h-36ZM16 44h12v6h-12Z", "#170b2e"],
      ["M34 28H90V96H34Z", "#19c37d"],
      ["M42 42h38v6h-38ZM42 54h38v6h-38ZM42 66h24v6h-24Z", "#0b4a33"],
    ],
    title: "Something started copying it",
    dates: "September 2026 to now",
    text: "I joined a plagiarism detection platform as a senior software engineer, building microservices, mostly in Python, that use lexical, semantic and discrepancy analysis. That green one is a fake. Catch it three times.",
    says: "Hang on. Who's that?",
    action: "Grab the copy",
  },
  {
    id: "cake",
    label: "A four-layer cake",
    art: [
      ["M14 74H86V92H14Z", "#ff3b4e"],
      ["M14 58H86V74H14Z", "#ffd21f"],
      ["M14 42H86V58H14Z", "#19c37d"],
      ["M14 26H86V42H14Z", "#9b7bff"],
      ["M46 8h8v18h-8Z", "#fffbe9"],
    ],
    title: "Now it leads a team",
    dates: "December 2026 to now",
    text: "I'm the tech lead, managing development, QA, DevOps and data science. A lot of the job is getting people unblocked, so when a crate lands on somebody, knock it off.",
    says: "Everyone, this is everyone.",
    action: "Unblock someone",
  },
];

/** The creature isn't AI. It looks for these, in order, and gives up. */
const ANSWERS: [pattern: RegExp, answer: string][] = [
  [
    /train|document|data\b|secret/i,
    "Documents. That's all you're getting out of me.",
  ],
  [
    /are you (an? )?(ai|bot|real|robot|llm)|chatgpt|\bgpt\b/i,
    "No, I'm hair and a list of answers. The real one was AI.",
  ],
  [
    /tech|stack|built with|language|python|tools?\b/i,
    "Python and Flask, with Next.js, PostgreSQL, Kubernetes, Terraform and Azure.",
  ],
  [
    /who (built|made|created|coded)|developer|alone|team/i,
    "A team at first. From December 2024 the only developer was Ranj.",
  ],
  [/where|nationwide|country|how many/i, "Everywhere. I went nationwide."],
  [
    /client|who (is|was) it for|customer|government/i,
    "The public sector. I'd tell you more, but I like my job.",
  ],
  [
    /clear(ed|ance)|security|\bsc\b/i,
    "Ranj is SC cleared. I'm not even house trained.",
  ],
  [/degree|uni|study|exeter/i, "A first, from Exeter. Feed me the hat."],
  [
    /hire|job|contact|email|available|work with/i,
    "Try the contact page. Ranj reads it. I just eat it.",
  ],
  [/name|who are you/i, "I'm a career. Four years old and still growing."],
  [/hungry|eat|food|feed/i, "Always."],
  [/\b(hi|hello|hey|hiya)\b/i, "Hello! You look delicious."],
];
const SHRUG = "No idea. Ask me about the chatbot, or what I'm built with.";

const answer = (question: string) =>
  ANSWERS.find(([pattern]) => pattern.test(question))?.[1] ?? SHRUG;

const QUESTIONS = [
  "What are you built with?",
  "What were you trained on?",
  "Are you AI?",
];

/** What each check shows about the copy, and its excuse. */
const CATCHES = [
  { check: "Lexical check: same words.", excuse: "Everyone uses words!" },
  {
    check: "Semantic check: different words, same meaning.",
    excuse: "Great minds think alike?",
  },
  {
    check: "Discrepancy check: this part doesn't match the rest.",
    excuse: "Fine. I copied.",
  },
];

const TEAM = [
  { name: "Dev", colour: "#9b7bff" },
  { name: "QA", colour: "#19c37d" },
  { name: "DevOps", colour: "#ffd21f" },
  { name: "Data", colour: "#ff3b4e" },
];

/** Found by lamplight on the wall. */
const NOTES = [
  "12 weeks. Go.",
  "Can't say",
  "Not just generative AI",
  "Can't say this either",
  "Proof of concept",
  "Nice try",
];

export { answer, CATCHES, FOODS, NOTES, QUESTIONS, SHRUG, TEAM };
