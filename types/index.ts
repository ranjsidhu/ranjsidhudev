type ContactDetails = Readonly<{
  name: string;
  email: string;
  enquiryType: string;
  message: string;
}>;

type ProjectDetailsProps = Readonly<{
  slug: string;
  tagline: string;
  description: string;
  benefits: string[];
  work: string;
}>;

type Lens = "plain" | "lexical" | "semantic" | "discrepancy";

type IdeaId = "systems" | "people" | "delivery" | "language";

type Idea = Readonly<{ id: IdeaId; label: string }>;

type CareerEntry = Readonly<{
  id: string;
  title: string;
  dates: string;
  role: string;
  text: string[];
  tech: string[];
  /** What is different from the chapter before this one. */
  changes: { from: string; to: string }[];
}>;

export type {
  CareerEntry,
  ContactDetails,
  Idea,
  IdeaId,
  Lens,
  ProjectDetailsProps,
};
