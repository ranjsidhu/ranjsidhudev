import { pageMetadata } from "@/lib/seo";
import Contact from "./Contact";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact",
  description:
    "Get in touch with Ranj Sidhu, tech lead at IBM, about roles, projects and collaborations.",
});

export default function ContactPage() {
  return <Contact />;
}
