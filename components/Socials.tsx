const SOCIALS = [
  { label: "GitHub", href: "https://github.com/ranjsidhu" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/ranjsidhu/" },
  { label: "Instagram", href: "https://www.instagram.com/ranjsidhu.dev/" },
  { label: "Email", href: "mailto:ranj@ranjsidhu.dev" },
];

export default function Socials() {
  return (
    <ul className="socials">
      {SOCIALS.map(({ label, href }) => (
        <li key={label}>
          <a
            href={href}
            {...(href.startsWith("https:") && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
