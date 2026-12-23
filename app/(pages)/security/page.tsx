import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Security Policy",
  description:
    "Security policy and responsible disclosure guidelines for Ranj Sidhu's website and services.",
  openGraph: {
    title: "Security Policy | Ranj Sidhu",
    description:
      "Learn about our security practices and how to responsibly report security vulnerabilities.",
  },
};

const SECTIONS = [
  {
    title: "What to include in a report",
    items: [
      "Description of the vulnerability",
      "Steps to reproduce the issue",
      "Potential impact of the vulnerability",
      "Any suggested fixes (if available)",
    ],
  },
  {
    title: "What to expect from me",
    items: [
      "Prompt acknowledgment of your report",
      "Regular updates on the progress of fixing the vulnerability",
      "Credit for your discovery (if you wish to be credited)",
      "No legal action against you for responsible disclosure",
    ],
  },
  {
    title: "How I keep things secure",
    items: [
      "Regular security updates and patches",
      "Secure coding practices and code reviews",
      "Dependency vulnerability scanning",
      "HTTPS encryption for all communications",
      "Regular security assessments",
    ],
  },
];

export default function SecurityPage() {
  return (
    <div className="security">
      <header>
        <h1>Security policy</h1>
        <p>
          I take the security of my website and services seriously. If you
          believe you&apos;ve found a vulnerability, I appreciate your help in
          disclosing it to me responsibly.
        </p>
        <a className="button" href="mailto:ranj@ranjsidhu.dev">
          Email ranj@ranjsidhu.dev
        </a>
      </header>
      {SECTIONS.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <ul>
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
