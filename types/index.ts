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

export type { CareerEntry, ContactDetails, ProjectDetailsProps };
