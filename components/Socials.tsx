import { FaEnvelope, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

const SOCIALS = [
  {
    label: "GitHub",
    href: "https://github.com/ranjsidhu",
    Icon: FaGithub,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/ranjsidhu/",
    Icon: FaLinkedin,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/ranjsidhu.dev/",
    Icon: FaInstagram,
  },
  { label: "Email", href: "mailto:ranj@ranjsidhu.dev", Icon: FaEnvelope },
];

/** Social links, as the pigeonholes in the building's post room. */
export default function Socials() {
  return (
    <ul className="pigeonholes">
      {SOCIALS.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            {...(href.startsWith("https:") && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
          >
            <Icon size={22} aria-hidden="true" />
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
