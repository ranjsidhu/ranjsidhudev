import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/constants";

type PageSeo = Readonly<{
  path: string;
  /** Without the site name, which gets added. Leave it out on the home page. */
  title?: string;
  description?: string;
  /** For a title that already has my name in it. */
  absolute?: boolean;
}>;

/**
 * A page's title, description, canonical URL and social cards. Next.js
 * replaces openGraph and twitter whole instead of merging them with the
 * layout's, so every page needs the full set, image included.
 */
const pageMetadata = ({
  path,
  title,
  description = SITE_DESCRIPTION,
  absolute = false,
}: PageSeo): Metadata => {
  const full = title
    ? absolute
      ? title
      : `${title} | Ranj Sidhu`
    : SITE_TITLE;
  return {
    title: { absolute: full },
    description,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": [
          { url: "/feed.xml", title: "RSS Feed for Ranj Sidhu" },
        ],
      },
    },
    openGraph: {
      title: full,
      description,
      url: path,
      siteName: "Ranj Sidhu",
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: "Ranj Sidhu, tech lead at IBM",
        },
      ],
      locale: "en_GB",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: full,
      description,
      images: ["/og.png"],
      creator: "@ranjsidhu9",
    },
  };
};

const PERSON_ID = `${SITE_URL}/#person`;

/** Who I am, and which site is mine, for search engines. */
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Ranj Sidhu",
      alternateName: "ranjsidhu.dev",
      url: `${SITE_URL}/`,
      inLanguage: "en-GB",
      publisher: { "@id": PERSON_ID },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Ranj Sidhu",
      givenName: "Ranj",
      familyName: "Sidhu",
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/og.png`,
      jobTitle: "Tech Lead",
      worksFor: {
        "@type": "Organization",
        name: "IBM",
        url: "https://www.ibm.com/",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Exeter",
        url: "https://www.exeter.ac.uk/",
      },
      description: SITE_DESCRIPTION,
      knowsAbout: [
        "Software engineering",
        "Generative AI",
        "Python",
        "TypeScript",
        "Next.js",
        "Kubernetes",
        "Terraform",
      ],
      sameAs: [
        "https://github.com/ranjsidhu",
        "https://www.linkedin.com/in/ranjsidhu/",
        "https://x.com/ranjsidhu9",
        "https://www.instagram.com/ranjsidhu.dev/",
      ],
    },
  ],
};

const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/about`,
  mainEntity: { "@id": PERSON_ID, "@type": "Person", name: "Ranj Sidhu" },
};

/** Shows "Projects > Name" above a project in search results. */
const projectJsonLd = (slug: string, title: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { name: "Projects", item: `${SITE_URL}/projects` },
    { name: title, item: `${SITE_URL}/projects/${slug}` },
  ].map((crumb, i) => ({ "@type": "ListItem", position: i + 1, ...crumb })),
});

export { pageMetadata, profileJsonLd, projectJsonLd, siteJsonLd };
