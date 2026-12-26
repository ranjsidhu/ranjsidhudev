import Link from "next/link";
import { navLinks } from "@/constants";
import Socials from "./Socials";

export default function Footer() {
  return (
    <footer className="footer">
      <Link className="footer-call" href="/contact">
        Get in touch
      </Link>
      <div className="footer-links">
        <nav aria-label="Footer">
          <ul>
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <Socials />
        <p>&copy; {new Date().getFullYear()} Ranj Sidhu</p>
      </div>
    </footer>
  );
}
