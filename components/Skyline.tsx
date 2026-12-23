// [x, width, height] of each block, on a 1600 x 400 canvas.
const FAR = [
  [0, 130, 170],
  [120, 90, 250],
  [230, 150, 140],
  [370, 70, 300],
  [450, 160, 190],
  [640, 110, 260],
  [760, 170, 150],
  [940, 80, 330],
  [1030, 150, 210],
  [1200, 100, 280],
  [1310, 160, 170],
  [1480, 120, 240],
];
const NEAR = [
  [-20, 170, 110],
  [160, 110, 190],
  [290, 190, 90],
  [500, 120, 150],
  [640, 200, 70],
  [860, 130, 170],
  [1010, 180, 100],
  [1210, 120, 200],
  [1350, 260, 120],
];

const windows = NEAR.flatMap(([x, width, height], block) =>
  Array.from({ length: Math.floor((width - 24) / 26) }, (_, column) =>
    Array.from({ length: Math.floor((height - 20) / 30) }, (_, row) => ({
      x: x + 16 + column * 26,
      y: 400 - height + 16 + row * 30,
      lit: (block * 5 + column * 3 + row * 7) % 4 < 2,
    })),
  ).flat(),
);

/** The city behind the building. */
export default function Skyline() {
  return (
    <svg
      className="skyline"
      viewBox="0 0 1600 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <g className="skyline-far">
        {FAR.map(([x, width, height]) => (
          <rect
            key={x}
            x={x}
            y={400 - height}
            width={width}
            height={height + 80}
          />
        ))}
        <path d="M940 70l40-60 40 60ZM370 100l35-34 35 34ZM404 66V20" />
      </g>
      <g className="skyline-near">
        {NEAR.map(([x, width, height]) => (
          <rect
            key={x}
            x={x}
            y={400 - height}
            width={width}
            height={height + 80}
          />
        ))}
        <path d="M160 210l55-46 55 46ZM1210 200h120l-20-34h-80ZM500 250q60-60 120 0Z" />
        {windows.map(({ x, y, lit }) => (
          <rect
            key={`${x}-${y}`}
            className={lit ? "window-lit" : "window"}
            x={x}
            y={y}
            width="12"
            height="16"
          />
        ))}
      </g>
    </svg>
  );
}
