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

type FoodId = "cv" | "lamp" | "chat" | "degree" | "copy" | "cake";

type Food = Readonly<{
  id: FoodId;
  /** What it says on the shelf. */
  label: string;
  /** Drawn in a 100 by 100 box: path data and fill. */
  art: [path: string, fill: string][];
  title: string;
  dates: string;
  text: string;
  /** What the creature says once it has swallowed. */
  says: string;
  /** The button that sets off this food's trick. */
  action?: string;
}>;

export type { CareerEntry, ContactDetails, Food, FoodId, ProjectDetailsProps };
