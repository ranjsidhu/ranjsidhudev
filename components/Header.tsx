"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks } from "@/constants";

export default function Header() {
  const path = usePathname();
  return (
    <header className="masthead">
      <Link className="masthead-name" href="/" aria-label="Ranj Sidhu, home">
        Ranj Sidhu
      </Link>
      <nav aria-label="Main">
        {navLinks
          .filter(({ href }) => href !== "/" && href !== "/security")
          .map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={
                path === href
                  ? "page"
                  : path?.startsWith(`${href}/`)
                    ? "true"
                    : undefined
              }
            >
              {label}
            </Link>
          ))}
      </nav>
    </header>
  );
}
