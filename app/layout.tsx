import type { Metadata } from "next";
import { Dela_Gothic_One, Familjen_Grotesk } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import { Footer, LiftDoors, LiftPanel } from "@/components";
import { BOOT_SCRIPT } from "@/lib/building";
import "./globals.css";

const display = Dela_Gothic_One({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
});

const text = Familjen_Grotesk({
  variable: "--font-text",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ranjsidhu.dev"),
  title: {
    default: "Ranj Sidhu",
    template: "%s | Ranj Sidhu",
  },
  description:
    "Software Engineer specialising in full-stack development, with expertise in modern web technologies and best practices.",
  keywords: [
    "Software Engineer",
    "Full Stack Developer",
    "Web Development",
    "React",
    "Next.js",
    "TypeScript",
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
    title: "Ranj Sidhu | Software Engineer",
    description:
      "Software Engineer specialising in full-stack development, with expertise in modern web technologies and best practices.",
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
    title: "Ranj Sidhu | Software Engineer",
    description:
      "Software Engineer specialising in full-stack development, with expertise in modern web technologies and best practices.",
    images: ["/og.png"],
    creator: "@ranjsidhu",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ranj Sidhu",
  url: "https://ranjsidhu.dev",
  jobTitle: "Software Engineer",
  description:
    "Software Engineer specialising in full-stack development, with expertise in modern web technologies and best practices.",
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
    <html
      lang="en"
      className={`${display.variable} ${text.variable}`}
      // BOOT_SCRIPT sets data attributes on this element before hydration.
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="RSS Feed for Ranj Sidhu"
          href="/feed.xml"
        />
        <meta name="theme-color" content="#ffc72c" />
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a constant from our own source, inlined so it runs before first paint
          dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }}
        />
        <Script id="json-ld" type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </Script>
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <LiftPanel />
        <main id="main">{children}</main>
        <Footer />
        <LiftDoors />
        <Toaster
          position="top-center"
          toastOptions={{ className: "notice", duration: 7000 }}
        />
      </body>
    </html>
  );
}
