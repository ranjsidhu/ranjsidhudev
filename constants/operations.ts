type Operation = Readonly<{
  id: string;
  /** The codename, split where the bar goes. */
  open: string;
  covered: string;
  dates: string;
  /** The career entry it's about. */
  job: string;
}>;

const OPERATIONS: Operation[] = [
  {
    id: "paper-trail",
    open: "PAPER",
    covered: "TRAIL",
    dates: "September 2022 to October 2023",
    job: "cv-generator",
  },
  {
    id: "dead-light",
    open: "DEAD",
    covered: "LIGHT",
    dates: "October 2023 to April 2024",
    job: "lighthouse",
  },
  {
    id: "lone-wolf",
    open: "LONE",
    covered: "WOLF",
    dates: "April 2024 to September 2026",
    job: "chatbot",
  },
  {
    id: "double-life",
    open: "DOUBLE",
    covered: "LIFE",
    dates: "September 2022 to July 2026",
    job: "degree",
  },
  {
    id: "copycat",
    open: "COPY",
    covered: "CAT",
    dates: "September 2026 to now",
    job: "plagiarism",
  },
  {
    id: "the-handler",
    open: "THE",
    covered: "HANDLER",
    dates: "December 2026 to now",
    job: "plagiarism",
  },
];

export type { Operation };
export { OPERATIONS };
