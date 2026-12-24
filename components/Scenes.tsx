import type { Slot } from "@/lib/zoom";

/*
 * Nine drawings, each on a 1600 x 1000 sheet. SLOTS[i] is the space left in
 * drawing i + 1 for drawing i. Captions cover the left third on wide screens
 * and phones crop to the middle, so anything that matters sits between
 * x = 560 and x = 1410.
 */
const SLOTS: Slot[] = [
  { x: 730, y: 90, width: 520 }, // the name, on the CV
  { x: 770, y: 370, width: 420 }, // the CV, on the workshop wall
  { x: 610, y: 462, width: 400 }, // the wall, in the chat
  { x: 914, y: 453, width: 150 }, // the chat, on one screen of many
  { x: 700, y: 366, width: 420 }, // the screens, on the laptop
  { x: 587, y: 262, width: 366 }, // the desk, in a document
  { x: 780, y: 378, width: 410 }, // the documents, on the team's board
  { x: 1212, y: 641, width: 112 }, // the board, as a full stop
];

type Bar = [x: number, y: number, width: number];

const Bars = ({ bars, height = 14 }: { bars: Bar[]; height?: number }) =>
  bars.map(([x, y, width]) => (
    <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} />
  ));

const Name = () => (
  <>
    <rect className="lilac" width="1600" height="1000" />
    <g className="plum heavy" fontSize="350">
      <text x="556" y="470">
        Ranj
      </text>
      <text x="556" y="780">
        Sidhu
      </text>
    </g>
    <rect className="red cursor" x="1292" y="520" width="22" height="262" />
  </>
);

const Cv = () => (
  <>
    <rect className="petrol" width="1600" height="1000" />
    <rect className="petrol-dark" x="700" y="70" width="660" height="1000" />
    <rect className="white" x="660" y="40" width="660" height="1000" />
    <g className="plum strong">
      <text x="730" y="495" fontSize="40">
        Degree apprentice, IBM
      </text>
      <text x="730" y="690" fontSize="30">
        First project
      </text>
      <text x="730" y="835" fontSize="30">
        Before that
      </text>
    </g>
    <g className="plum" fontSize="25">
      <text x="730" y="538">
        September 2022 to July 2026
      </text>
      <text x="730" y="730">
        A tool that generates CVs
      </text>
      <text x="730" y="875">
        Sixth form
      </text>
    </g>
    <g className="lilac">
      <Bars
        bars={[
          [730, 575, 520],
          [730, 603, 440],
          [730, 757, 480],
          [730, 902, 390],
          [730, 930, 460],
        ]}
      />
    </g>
  </>
);

const NOTES: [column: number, y: number, span: number, tone: string][] = [
  [0, 170, 3, "white"],
  [2, 250, 3, "lilac"],
  [7, 170, 4, "white"],
  [8, 250, 3, "lilac"],
  [0, 700, 2, "lilac"],
  [3, 700, 3, "white"],
  [7, 780, 4, "white"],
  [1, 780, 4, "lilac"],
];

const Wall = () => (
  <>
    <rect className="red" width="1600" height="1000" />
    {Array.from({ length: 12 }, (_, i) => i + 1).map((week) => (
      <g key={week}>
        <rect
          className="red-dark"
          x={491 + week * 71}
          y="130"
          width="3"
          height="790"
        />
        <text
          className="white-text strong"
          x={527 + week * 71}
          y="105"
          fontSize="30"
          textAnchor="middle"
        >
          {week}
        </text>
      </g>
    ))}
    <text className="white-text strong" x="562" y="58" fontSize="30">
      Week
    </text>
    {NOTES.map(([column, y, span, tone]) => (
      <g key={`${column}-${y}`}>
        <rect
          className={tone}
          x={570 + column * 71}
          y={y}
          width={span * 71 - 14}
          height="58"
        />
        <rect
          className="plum"
          x={584 + column * 71}
          y={y + 24}
          width={span * 71 - 70}
          height="9"
        />
      </g>
    ))}
    {[
      [570, 380],
      [1224, 520],
    ].map(([x, y]) => (
      <g key={x}>
        <rect className="black" x={x} y={y} width="180" height="116" />
        <text
          className="white-text strong"
          x={x + 90}
          y={y + 68}
          fontSize="28"
          textAnchor="middle"
        >
          Can&apos;t say
        </text>
      </g>
    ))}
    <rect className="red-dark" x="782" y="382" width="420" height="262" />
  </>
);

const CHAT: [text: string, y: number, width: number, mine: boolean][] = [
  ["Who built the UI?", 62, 330, true],
  ["Ranj did.", 138, 180, false],
  ["And designed the database?", 214, 460, true],
  ["Also Ranj.", 290, 205, false],
  ["What was he doing before this?", 366, 520, true],
  ["And after December 2024?", 740, 445, true],
  ["Just Ranj.", 822, 200, false],
];

const Chat = () => (
  <>
    <rect className="pale" width="1600" height="1000" />
    {CHAT.map(([text, y, width, mine]) => {
      const x = mine ? 1405 - width : 590;
      return (
        <g key={text}>
          <rect
            className={mine ? "plum" : "lilac"}
            x={x}
            y={y}
            width={width}
            height="62"
            rx="18"
          />
          <text
            className={mine ? "white-text" : "plum"}
            x={x + 26}
            y={y + 41}
            fontSize="30"
          >
            {text}
          </text>
        </g>
      );
    })}
    <rect className="lilac" x="590" y="446" width="440" height="282" rx="18" />
  </>
);

/** The chat as it looks from far away, for screens nobody zooms into. */
const TinyChat = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className="pale" width="150" height="94" />
    <g className="plum">
      <Bars
        height={6}
        bars={[
          [101, 8, 31],
          [89, 23, 43],
          [83, 37, 49],
          [90, 69, 42],
        ]}
      />
    </g>
    <g className="lilac">
      <Bars
        height={6}
        bars={[
          [55, 15, 17],
          [55, 31, 19],
          [55, 77, 19],
        ]}
      />
      <rect x="55" y="42" width="41" height="26" />
    </g>
  </g>
);

const Screens = () => (
  <>
    <rect className="plum" width="1600" height="1000" />
    {Array.from({ length: 81 }, (_, i) => {
      const column = i % 9;
      const row = Math.floor(i / 9);
      return (
        <TinyChat
          key={`screen-${column}-${row}`}
          x={914 + (column - 5) * 182}
          y={453 + (row - 4) * 124}
        />
      );
    })}
  </>
);

/** `altered` draws the copy, with three things quietly changed. */
const Desk = ({ altered = false }: { altered?: boolean }) => (
  <>
    <rect className="apricot" width="1600" height="1000" />
    <rect className="plum" y="730" width="1600" height="270" />

    <rect className="plum" x="1160" y="90" width="250" height="180" />
    <rect className="white" x="1174" y="104" width="222" height="152" />
    <g className="plum strong" textAnchor="middle">
      <text x="1285" y="160" fontSize="30">
        First class
      </text>
      <text x="1285" y="192" fontSize="20">
        BSc (Hons)
      </text>
    </g>
    <circle className={altered ? "petrol" : "red"} cx="1285" cy="226" r="17" />

    <rect className="plum" x="680" y="346" width="460" height="306" rx="16" />
    <path className="pale" d="M654 652H1166L1190 700H630Z" />
    <rect className="lilac" x="630" y="700" width="560" height="34" />
    {altered && (
      <svg
        x={SLOTS[4].x}
        y={SLOTS[4].y}
        width={SLOTS[4].width}
        height={SLOTS[4].width * 0.625}
        viewBox="0 0 1600 1000"
        aria-hidden="true"
      >
        <Screens />
      </svg>
    )}

    <g transform="translate(-122 0)">
      <rect className="red" x="1290" y="694" width="250" height="40" />
      <rect className="petrol" x="1306" y="654" width="220" height="40" />
      <rect className="white" x="1298" y="614" width="230" height="40" />
      <path className="plum" d="M1410 512L1548 562L1410 612L1272 562Z" />
      <path className="plum" d="M1340 580V614H1480V580Z" />
      <path
        className="tassel"
        d={altered ? "M1410 562L1520 574V640" : "M1410 562L1300 574V640"}
      />
    </g>

    {!altered && (
      <g>
        <path className="handle" d="M578 668H548V708H578" />
        <rect className="petrol" x="560" y="644" width="64" height="90" />
      </g>
    )}
    <path className="lamp" d="M590 734V734M470 734V420L590 300" />
    <path className="red" d="M540 330L620 250L700 370L660 400Z" />
  </>
);

/** What differs in the copy, in the desk drawing's own units. */
const DIFFERENCES = [
  { id: "mug", label: "The mug has gone", x: 590, y: 690, r: 100 },
  { id: "seal", label: "The seal changed colour", x: 1285, y: 226, r: 90 },
  { id: "tassel", label: "The tassel swapped sides", x: 1288, y: 585, r: 150 },
] as const;

type DifferenceId = (typeof DIFFERENCES)[number]["id"];

type SceneProps = {
  found: ReadonlySet<DifferenceId>;
  onFind: (id: DifferenceId) => void;
};

const COPY_X = 1012;

const Documents = ({ found, onFind }: SceneProps) => {
  const slot = SLOTS[5];
  const scale = slot.width / 1600;
  return (
    <>
      <rect className="lilac" width="1600" height="1000" />
      {[slot.x, COPY_X].map((x, copy) => (
        <g key={x}>
          <rect
            className="white"
            x={x - 22}
            y="70"
            width={slot.width + 44}
            height="860"
          />
          <text className="plum strong" x={x} y="125" fontSize="32">
            {copy ? "The copy" : "The original"}
          </text>
          <g className="grey">
            <Bars
              bars={[
                [x, 158, 366],
                [x, 218, 250],
                [x, 530, 366],
                [x, 616, 366],
                [x, 702, 210],
                [x, 850, 300],
              ]}
            />
          </g>
          {/* Lexical: the same words, in the same place. */}
          <g className="petrol">
            <rect x={x} y="184" width="300" height="20" />
            <rect x={x} y="556" width="340" height="20" />
          </g>
          {/* Semantic: the same thing, said at a different length. */}
          <g className="red">
            <rect x={x} y="642" width={copy ? 200 : 320} height="20" />
            <rect x={x} y="668" width={copy ? 290 : 160} height="20" />
          </g>
        </g>
      ))}
      <path className="link petrol-line" d="M887 194H1012M927 566H1012" />
      <path className="link red-line" d="M907 652L1012 678" />
      <g className="plum strong" fontSize="25">
        <rect className="petrol" x={slot.x} y="762" width="22" height="22" />
        <text x={slot.x + 34} y="782">
          Same words
        </text>
        <rect className="red" x={slot.x} y="800" width="22" height="22" />
        <text x={slot.x + 34} y="820">
          Same meaning
        </text>
        <circle className="ring" cx={COPY_X + 12} cy="773" r="10" />
        <text x={COPY_X + 34} y="782">
          Doesn&apos;t match
        </text>
      </g>
      <svg
        x={COPY_X}
        y={slot.y}
        width={slot.width}
        height={slot.width * 0.625}
        viewBox="0 0 1600 1000"
        aria-hidden="true"
      >
        <Desk altered />
      </svg>
      {DIFFERENCES.map(({ id, x, y, r }) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the caption's button, which does the same from the keyboard
        <circle
          key={id}
          className={found.has(id) ? "ring" : "spot"}
          data-difference={id}
          cx={COPY_X + x * scale}
          cy={slot.y + y * scale}
          r={r * scale}
          onClick={() => onFind(id)}
        />
      ))}
    </>
  );
};

const TEAMS: [name: string, x: number, y: number][] = [
  ["Development", 565, 110],
  ["QA", 1125, 110],
  ["DevOps", 565, 720],
  ["Data science", 1125, 720],
];

const Board = () => (
  <>
    <rect className="petrol" width="1600" height="1000" />
    <path
      className="wire"
      d="M705 280V503H1265V280M705 720V503M1265 720V503M985 110V890"
    />
    {TEAMS.map(([name, x, y]) => (
      <g key={name}>
        <rect className="white" x={x} y={y} width="280" height="170" />
        <text className="plum strong" x={x + 24} y={y + 52} fontSize="36">
          {name}
        </text>
        <g className="lilac">
          <Bars
            bars={[
              [x + 24, y + 84, 210],
              [x + 24, y + 110, 160],
              [x + 24, y + 136, 190],
            ]}
          />
        </g>
      </g>
    ))}
    <rect className="red" x="885" y="70" width="200" height="66" />
    <rect className="red" x="885" y="864" width="200" height="66" />
    <g className="white-text strong" fontSize="28" textAnchor="middle">
      <text x="985" y="112">
        Stakeholders
      </text>
      <text x="985" y="906">
        Architecture
      </text>
    </g>
    <rect className="white" x="768" y="366" width="434" height="280" />
  </>
);

const Close = () => (
  <>
    <rect className="lilac" width="1600" height="1000" />
    <g className="plum heavy" fontSize="310">
      <text x="556" y="410">
        Get in
      </text>
      <text x="556" y="710">
        touch
      </text>
    </g>
  </>
);

const SCENES = [
  Name,
  Cv,
  Wall,
  Chat,
  Screens,
  Desk,
  Documents,
  Board,
  Close,
] as ((props: SceneProps) => React.ReactNode)[];

export type { DifferenceId };
export { DIFFERENCES, SCENES, SLOTS };
