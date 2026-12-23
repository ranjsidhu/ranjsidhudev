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
  /** The illustrated room shown at the top of the page. */
  children: React.ReactNode;
}>;

export type { ContactDetails, ProjectDetailsProps };
