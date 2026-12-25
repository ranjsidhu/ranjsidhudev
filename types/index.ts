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

type CareerEntry = Readonly<{
  id: string;
  title: string;
  dates: string;
  role: string;
  text: string[];
  tech: string[];
  later?: { title: string; dates: string; text: string[] };
}>;

type Colour = "red" | "green" | "yellow" | "blue";

type ShowId =
  | "news"
  | "shop"
  | "lighthouse"
  | "everybody"
  | "quiz"
  | "parade"
  | "choir"
  | "closedown";

type Show = Readonly<{
  id: ShowId;
  name: string;
  dates: string;
  text: string;
  /** The career entry it's about. */
  job?: string;
}>;

export type {
  CareerEntry,
  Colour,
  ContactDetails,
  ProjectDetailsProps,
  Show,
  ShowId,
};
