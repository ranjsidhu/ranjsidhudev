import type { Metadata } from "next";
import Contact from "./Contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Ranj Sidhu, tech lead at IBM, about roles, projects and collaborations.",
  openGraph: {
    title: "Contact | Ranj Sidhu",
    description:
      "Write to Ranj Sidhu about a role, a project or a collaboration.",
  },
};

export default function ContactPage() {
  return <Contact />;
}
