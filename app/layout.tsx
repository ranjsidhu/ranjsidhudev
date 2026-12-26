import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import { Footer, Header } from "@/components";
import "./globals.css";

const display = Archivo({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["wdth"],
});

const text = IBM_Plex_Mono({
  variable: "--font-text",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ranjsidhu.dev"),
  title: {
    default: "Ranj Sidhu",
    template: "%s | Ranj Sidhu",
  },
  description:
    "Tech lead at IBM, building AI platforms for the public sector. Full-stack software engineer working in Python, TypeScript, Next.js and Kubernetes.",
  keywords: [
    "Tech Lead",
    "Software Engineer",
    "Full Stack Developer",
    "Web Development",
    "React",
    "Next.js",
    "TypeScript",
    "Python",
  ],
  authors: [{ name: "Ranj Sidhu" }],
  creator: "Ranj Sidhu",
  publisher: "Ranj Sidhu",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Ranj Sidhu | Tech Lead",
    description:
      "Tech lead at IBM, building AI platforms for the public sector. Full-stack software engineer working in Python, TypeScript, Next.js and Kubernetes.",
    url: "https://ranjsidhu.dev",
    siteName: "Ranj Sidhu",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Ranj Sidhu — Portfolio",
      },
    ],
    locale: "en_UK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ranj Sidhu | Tech Lead",
    description:
      "Tech lead at IBM, building AI platforms for the public sector. Full-stack software engineer working in Python, TypeScript, Next.js and Kubernetes.",
    images: ["/og.png"],
    creator: "@ranjsidhu",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ranj Sidhu",
  url: "https://ranjsidhu.dev",
  jobTitle: "Tech Lead",
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Exeter" },
  worksFor: { "@type": "Organization", name: "IBM" },
  description:
    "Tech lead at IBM, building AI platforms for the public sector. Full-stack software engineer working in Python, TypeScript, Next.js and Kubernetes.",
  sameAs: [
    "https://github.com/ranjsidhu",
    "https://linkedin.com/in/ranjsidhu",
    "https://twitter.com/ranjsidhu",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="RSS Feed for Ranj Sidhu"
          href="/feed.xml"
        />
        <meta name="theme-color" content="#07090b" />
        <Script id="json-ld" type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </Script>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Toaster
          position="top-center"
          toastOptions={{ className: "notice", duration: 7000 }}
        />
      </body>
    </html>
  );
}
