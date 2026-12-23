// Every page is a floor of the building; the lift panel lists them top down.
const navLinks = [
  { href: "/", label: "Home", floor: "R" },
  { href: "/projects", label: "Projects", floor: "3" },
  { href: "/about", label: "About", floor: "2" },
  { href: "/contact", label: "Contact", floor: "G" },
  { href: "/security", label: "Security", floor: "B" },
];

/** The floor a path lives on, or "?" when the lift doesn't go there. */
const floorFor = (path: string): string =>
  navLinks.find(
    ({ href }) =>
      path === href || (href !== "/" && path.startsWith(`${href}/`)),
  )?.floor ?? "?";

export { floorFor, navLinks };
