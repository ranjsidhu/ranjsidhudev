import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { Footer, Header, JsonLd } from "@/components";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/constants";
import { siteJsonLd } from "@/lib/seo";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Ranj Sidhu",
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: "Ranj Sidhu", url: SITE_URL }],
  creator: "Ranj Sidhu",
  publisher: "Ranj Sidhu",
  manifest: "/manifest.json",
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
};

export const viewport: Viewport = { themeColor: "#07090b" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" className={`${display.variable} ${text.variable}`}>
      <body>
        <JsonLd data={siteJsonLd} />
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
