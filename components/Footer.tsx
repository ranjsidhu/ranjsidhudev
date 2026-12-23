import Link from "next/link";
import { navLinks } from "@/constants";
import Socials from "./Socials";

/** Everything below street level. */
export default function Footer() {
  return (
    <footer className="ground">
      <svg
        className="ground-finds"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <path className="strata" d="M0 150q240-50 520 0t520-10 400 0v280H0Z" />
        <path className="strata-deep" d="M0 300q300-40 640 0t800-20v140H0Z" />
        <g fill="#fff3dc">
          <path d="M1010 352c-14-20 12-32 20-14l72 12c4-20 32-14 24 6 14 14-8 32-20 14l-74-12c-6 18-32 12-22-6Z" />
          <path d="M250 356q46-44 92 0l-10 26h-72ZM276 360h10v12h-10ZM306 360h10v12h-10Z" />
        </g>
        <path
          className="worm"
          fill="none"
          stroke="#f08fae"
          strokeWidth="12"
          strokeLinecap="round"
          d="M690 372q18-28 36 0t36 0 36 0"
        />
      </svg>
      <div className="ground-inner">
        <p className="ground-note">
          Got a project in mind? <Link href="/contact">Drop me a line.</Link>
        </p>
        <nav className="ground-links" aria-label="Footer">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <Socials />
        <p className="ground-small">
          &copy; {new Date().getFullYear()} Ranj Sidhu. Made in the UK.
        </p>
      </div>
    </footer>
  );
}
