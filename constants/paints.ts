// The paint shelf: one tin per skill. Picking a tin repaints the building, so
// each slug needs a matching [data-paint] rule in app/globals.css.
const PAINTS = [
  { slug: "react", skill: "React", hex: "#e5432d" },
  { slug: "nextjs", skill: "Next.js", hex: "#2f2a26" },
  { slug: "typescript", skill: "TypeScript", hex: "#2d5b9e" },
  { slug: "tailwind", skill: "Tailwind CSS", hex: "#4f9b8a" },
  { slug: "uiux", skill: "UI/UX", hex: "#f08fae" },
  { slug: "node", skill: "Node.js", hex: "#4b7f3a" },
  { slug: "express", skill: "Express", hex: "#ee8322" },
  { slug: "postgresql", skill: "PostgreSQL", hex: "#1f4d5c" },
  { slug: "apis", skill: "APIs", hex: "#8b2c36" },
  { slug: "dashboards", skill: "Custom Dashboards", hex: "#d9c39a" },
];

const DEFAULT_PAINT = PAINTS[0].slug;

export { DEFAULT_PAINT, PAINTS };
