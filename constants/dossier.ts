/*
 * The parts of the file that aren't in the career history. The client isn't
 * named, and a test keeps it that way: anyone can read the page source, so
 * nothing really secret is under any of the bars.
 */

/** What a bar says each time someone pulls at one that won't come off. */
const REFUSALS = [
  "Nice try.",
  "Still no.",
  "I've signed things.",
  "This bar is structural.",
  "Honestly, it's less exciting than you think.",
  "You'd make a terrible spy.",
];

/** Turned this far round the alphabet before anyone's touched the dial. */
const CIPHER_START = 11;

const ORIGINAL = "I built the microservices that catch people copying";

/** Something to start from that's obviously been copied. */
const FORGERY = "I made the microservices that catch people copying";

const AGENTS = [
  { name: "Dev", cover: "Builds it" },
  { name: "QA", cover: "Breaks it" },
  { name: "DevOps", cover: "Ships it" },
  { name: "Data", cover: "Questions it" },
];

export { AGENTS, CIPHER_START, FORGERY, ORIGINAL, REFUSALS };
