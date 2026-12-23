"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { floorFor, navLinks } from "@/constants";
import { useTime } from "@/hooks/useBuilding";
import { toggleTime } from "@/lib/building";

/** Site navigation, as the control panel of a lift. */
export default function LiftPanel() {
  const pathname = usePathname();
  const floor = floorFor(pathname);
  const isNight = useTime() === "night";

  return (
    <nav className="panel" aria-label="Main navigation">
      <span className="panel-display" aria-hidden="true">
        {floor}
      </span>
      <ul className="panel-buttons">
        {navLinks.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="panel-link"
              aria-label={link.label}
              aria-current={
                pathname === link.href
                  ? "page"
                  : floor === link.floor
                    ? "true"
                    : undefined
              }
            >
              <span className="panel-button" aria-hidden="true">
                {link.floor}
              </span>
              <span className="panel-label" aria-hidden="true">
                {link.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="panel-switch"
        aria-label="Night time"
        aria-pressed={isNight}
        onClick={toggleTime}
      >
        <span className="panel-lever" aria-hidden="true" />
      </button>
    </nav>
  );
}
