const LOOKS = [
  { skin: "#8d5a3b", hair: "#1d1813", top: "#ffc72c", legs: "#2d5b9e" },
  { skin: "#f0c09a", hair: "#a9431e", top: "#f08fae", legs: "#1d1813" },
  { skin: "#c98a5e", hair: "#1d1813", top: "#fff3dc", legs: "#8b2c36" },
  { skin: "#5f3a26", hair: "#1d1813", top: "#e5432d", legs: "#fff3dc" },
  { skin: "#f3cfae", hair: "#e2b33c", top: "#4f9b8a", legs: "#1d1813" },
  { skin: "#b87a50", hair: "#2f2a26", top: "#ee8322", legs: "#1f4d5c" },
];

const HAIR = [
  // short
  "M15 26c-3-20 33-22 31 0-4-7-9-9-15-9s-12 2-16 9Z",
  // bob
  "M12 40c-5-34 41-36 36 0h-7c2-9 0-15-4-18-7 3-14 3-18 1-3 4-3 10-1 17Z",
  // bun
  "M30 1a7 7 0 0 1 6 10c8 2 12 8 10 16-4-7-9-9-16-9s-12 2-16 9c-2-8 2-14 10-16A7 7 0 0 1 30 1Z",
];

/** A small resident of the building. `look` picks one of six outfits. */
export default function Person({ look }: Readonly<{ look: number }>) {
  const { skin, hair, top, legs } = LOOKS[look % LOOKS.length];

  return (
    <svg className="person" viewBox="0 0 60 140" aria-hidden="true">
      <path fill={legs} d="M17 84h26l-1 50H32l-2-34-2 34H18Z" />
      <path fill="#1d1813" d="M14 134h15v6H11q0-5 3-6ZM31 134h13q4 1 5 6H31Z" />
      <path
        fill={top}
        d="M22 46h16c9 0 12 6 13 14l3 26h-9l-2-14v18H17V72l-2 14H6l3-26c1-8 4-14 13-14Z"
      />
      <path
        fill={skin}
        d="M6 86h9l-1 8H7ZM45 86h9l-1 8h-7ZM25 38h10v9q-5 5-10 0Z"
      />
      <circle cx="30" cy="27" r="14" fill={skin} />
      <path fill={hair} d={HAIR[look % HAIR.length]} />
      <g fill="#1d1813">
        <circle cx="25" cy="29" r="1.6" />
        <circle cx="35" cy="29" r="1.6" />
      </g>
    </svg>
  );
}
