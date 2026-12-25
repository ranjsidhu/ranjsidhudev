import type { Colour, Show } from "@/types";

/** The four keys on the front of the set, in order. */
const COLOURS: Colour[] = ["red", "green", "yellow", "blue"];

/** The TV guide. The client isn't named, and a test keeps it that way. */
const SHOWS: Show[] = [
  {
    id: "news",
    name: "News at When",
    dates: "Today",
    text: "I'm a tech lead at IBM, working on AI for the public sector. I'm SC cleared, too. The goose isn't.",
  },
  {
    id: "shop",
    name: "The CV Shop",
    dates: "September 2022 to October 2023",
    text: "I joined IBM as a degree apprentice, straight out of sixth form. My first project was a tool that generates CVs, for internal use.",
    job: "cv-generator",
  },
  {
    id: "lighthouse",
    name: "Live from the Lighthouse",
    dates: "October 2023 to April 2024",
    text: "Proofs of concept, 12 weeks each, showing a public sector client what AI could improve. I can't say which processes we looked at, so you're on the bleep button.",
    job: "lighthouse",
  },
  {
    id: "everybody",
    name: "Everybody Is Ranj",
    dates: "April 2024 to September 2026",
    text: "I joined a generative AI chatbot at the very start, as a junior developer. From December 2024 I was its only developer, and I saw it out to nationwide delivery. It was the first successful public sector implementation of generative AI for internal use.",
    job: "chatbot",
  },
  {
    id: "quiz",
    name: "University, Challenged",
    dates: "September 2022 to July 2026",
    text: "I was a degree apprentice until I graduated from Exeter with a first in Digital and Technology Solutions. Nearly all the work so far happened alongside it.",
    job: "degree",
  },
  {
    id: "parade",
    name: "Copy That",
    dates: "September 2026 to now",
    text: "A platform that detects plagiarism with lexical, semantic and discrepancy analysis. I joined as a senior software engineer, built out the microservices and made architecture decisions.",
    job: "plagiarism",
  },
  {
    id: "choir",
    name: "Songs of Standup",
    dates: "December 2026 to now",
    text: "Now I lead the team: development, QA, DevOps and data science. It's part hands-on, part management, and mostly getting everyone to come in at the right moment.",
    job: "plagiarism",
  },
  {
    id: "closedown",
    name: "Closedown",
    dates: "After hours",
    text: "That's everything so far. If you'd like me in your schedule, get in touch.",
  },
];

const HEADLINES = [
  "Local man put in charge of entire team",
  "Bread prices up again, says goose",
  "You hire Ranj. Nation rejoices",
];

/** What the CV machine picks from. */
const CV_PARTS = {
  name: [
    "Anita Pond",
    "Gus Ander",
    "Penny Feather",
    "Bill Webb",
    "Drake Waters",
  ],
  role: [
    "Senior Bread Analyst",
    "Head of Hissing",
    "Lead Waddler",
    "Pond Reliability Engineer",
    "Migration Consultant",
    "Chief Honking Officer",
    "Junior Swan",
  ],
  skill: [
    "Chasing cyclists",
    "Standing on one leg",
    "Flying in a V",
    "Holding a grudge",
    "Blocking footpaths",
    "Making eye contact",
    "Eating toast",
    "Being awake at 4am",
    "Stealing chips",
    "Glaring",
    "Fluent in duck",
  ],
  referee: ["A duck", "The park keeper", "My mum", "Nobody, they all ran away"],
};

/** Each line runs up to something the goose must not say. */
const LIGHTHOUSE_LINES = [
  { week: 1, line: "Week one. They asked us to use AI to improve" },
  { week: 5, line: "Week five. I can now reveal that we're looking at" },
  { week: 9, line: "Week nine. It isn't all generative AI. Some of it does" },
  { week: 12, line: "Week twelve. It's finished, and what it does is" },
];

/** The four hats, in key order, and who shouts for them. */
const HATS = [
  { hat: "beret", job: "UI" },
  { hat: "hardhat", job: "Database" },
  { hat: "cap", job: "Deployments" },
  { hat: "goggles", job: "ML pipelines" },
] as const;

const SHOUTS: { shout: string; hat: number }[] = [
  { shout: "This button's the wrong blue!", hat: 0 },
  { shout: "Where do the messages live?", hat: 1 },
  { shout: "It works on my machine. Ship it!", hat: 2 },
  { shout: "The model wants its documents!", hat: 3 },
  { shout: "Someone's added a column!", hat: 1 },
  { shout: "Can the logo be bigger?", hat: 0 },
  { shout: "The build's gone red!", hat: 2 },
  { shout: "Time to train it again!", hat: 3 },
  { shout: "It looks odd on my phone!", hat: 0 },
  { shout: "It's going nationwide. Deploy!", hat: 2 },
];

const QUIZ = [
  {
    question: "How long was I a degree apprentice?",
    answers: [
      "One long weekend",
      "September 2022 to July 2026",
      "Since I was an egg",
      "Until someone checked",
    ],
    right: 1,
  },
  {
    question: "Which university did I go to?",
    answers: ["Exeter", "The pond", "Honkford", "The one with the ducks"],
    right: 0,
  },
  {
    question: "What did I specialise in?",
    answers: ["Migration", "Bread", "Advanced hissing", "Software engineering"],
    right: 3,
  },
  {
    question: "And what did I come out with?",
    answers: ["A whistle", "Half a sandwich", "A first", "Someone's bike"],
    right: 2,
  },
];

const STATEMENT = "I went to the pond and ate some bread.";

const PARADE = [
  {
    check: "Lexical",
    question: "Who used the same words?",
    suspects: [
      "Ducks are overrated.",
      "I like a quiet lake.",
      "I went to the pond and ate some soup.",
      "I was on a bus.",
    ],
    guilty: 2,
    verdict: "Nearly word for word. That's a lexical match.",
  },
  {
    check: "Semantic",
    question: "Who said the same thing in different words?",
    suspects: [
      "I strolled to the lake and had a baguette.",
      "Some bread went to the pond and ate me.",
      "Bread is made of flour.",
      "I can't swim.",
    ],
    guilty: 0,
    verdict: "New words, same meaning. That's a semantic match.",
  },
  {
    check: "Discrepancy",
    question: "Whose story doesn't add up?",
    suspects: [
      "Honk. Honk honk.",
      "I got wet. It was a pond.",
      "I like bread. I eat bread.",
      "I like bread. Heretofore, one partook of the loaf.",
    ],
    guilty: 3,
    verdict: "Two sentences, two different writers. That's a discrepancy.",
  },
];

const CHOIR = ["Dev", "QA", "DevOps", "Data"];

export {
  CHOIR,
  COLOURS,
  CV_PARTS,
  HATS,
  HEADLINES,
  LIGHTHOUSE_LINES,
  PARADE,
  QUIZ,
  SHOUTS,
  SHOWS,
  STATEMENT,
};
