// Hero illustration (brand guide 7.1 and 7.4; shape from the client's mock-up 4, 2026-12-12):
// messy emails, documents and open questions flow into one AI engine (a cube with a chip on top)
// and come out as finished tasks. Flat, brand colors only: no gradients, no glow, no product names.
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: "var(--color-primary)",
  ink: "var(--color-ink)",
  blue: "var(--color-secondary)",
  blueDark: "var(--color-secondary-hover)",
  blueLight: "var(--color-secondary-light)",
  orange: "var(--color-accent)",
  bg: "var(--color-bg)",
  line: "var(--color-line)",
  lineDark: "var(--color-on-dark-muted)",
  white: "var(--color-white)",
  green: "var(--color-success)",
};

const FONT = "var(--font-inter), sans-serif";

/** The cube is drawn around (322, 240) and scaled up from there. */
const SCALE = 1.4;
const CUBE_SCALE = `translate(322 240) scale(${SCALE}) translate(-322 -240)`;
/** Where a point of the unscaled cube ends up on screen. */
const sx = (x: number) => 322 + (x - 322) * SCALE;
const sy = (y: number) => 240 + (y - 240) * SCALE;

function Envelope({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect
        x="-30"
        y="-21"
        width="60"
        height="42"
        rx="7"
        fill={C.white}
        stroke={C.lineDark}
        strokeWidth="2"
      />
      <path
        d="M-23 -14 L0 4 L23 -14"
        fill="none"
        stroke={C.blue}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function Doc({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path
        d="M-22 -29 H10 L22 -17 V29 H-22 Z"
        fill={C.white}
        stroke={C.lineDark}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10 -29 V-17 H22"
        fill="none"
        stroke={C.lineDark}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M-12 -7 H12 M-12 3 H12 M-12 13 H4"
        stroke={C.line}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </g>
  );
}

function Question({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight="800"
      fill={C.lineDark}
      fontFamily={FONT}
    >
      ?
    </text>
  );
}

type CardKind = "check" | "progress" | "box" | "calendar";

/** A finished task card: an icon on the left, text lines, and for some a green progress bar. */
function TaskCard({ y, kind }: { y: number; kind: CardKind }) {
  return (
    <g transform={`translate(470 ${y})`}>
      <rect
        width="160"
        height="54"
        rx="12"
        fill={C.white}
        stroke={C.line}
        strokeWidth="2"
      />
      {kind === "box" ? (
        <g transform="translate(14 14)">
          <rect
            width="26"
            height="26"
            rx="6"
            fill="none"
            stroke={C.green}
            strokeWidth="3"
          />
          <path
            d="M6 13 L11 18 L20 8"
            fill="none"
            stroke={C.green}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : kind === "calendar" ? (
        <g transform="translate(14 14)">
          <rect
            width="26"
            height="26"
            rx="5"
            fill="none"
            stroke={C.blue}
            strokeWidth="3"
          />
          <path
            d="M0 9 H26 M8 -3 V4 M18 -3 V4"
            stroke={C.blue}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="8" cy="17" r="2.5" fill={C.blue} />
          <circle cx="17" cy="17" r="2.5" fill={C.blue} />
        </g>
      ) : (
        <g>
          <circle cx="27" cy="27" r="13" fill={C.green} />
          <path
            d="M21 27 L25.5 31.5 L33.5 23"
            fill="none"
            stroke={C.white}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
      <rect x="54" y="15" width="88" height="8" rx="4" fill={C.lineDark} />
      {kind === "progress" ? (
        <>
          <rect x="54" y="31" width="88" height="8" rx="4" fill={C.line} />
          <rect x="54" y="31" width="58" height="8" rx="4" fill={C.green} />
        </>
      ) : (
        <rect x="54" y="31" width="58" height="8" rx="4" fill={C.line} />
      )}
    </g>
  );
}

function Head({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <path
      d={`M${x - 9} ${y - 7} L${x} ${y} L${x - 9} ${y + 7}`}
      fill="none"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

// The cube: three faces in isometric view. Top face corners: (322,150) (391,190) (322,230) (253,190).
const TOP = "matrix(0.866 0.5 -0.866 0.5 322 150)"; // local 80 x 80 square -> top face
const LEFT = "matrix(0.866 0.5 0 1 253 190)"; // local 80 x 90 -> left face
const RIGHT = "matrix(0.866 -0.5 0 1 322 230)"; // local 80 x 90 -> right face

/** The AI chip on top of the cube, drawn on the top face, with pins on every side. */
function Chip({
  lift,
  fill,
  inner,
}: {
  lift: number;
  fill: string;
  inner: boolean;
}) {
  return (
    <g transform={`translate(0 ${-lift})`}>
      <g transform={TOP}>
        {inner && (
          <g stroke={C.navy} strokeWidth="3.5" strokeLinecap="round">
            <path d="M28 10 V18 M40 10 V18 M52 10 V18" />
            <path d="M28 62 V70 M40 62 V70 M52 62 V70" />
            <path d="M10 28 H18 M10 40 H18 M10 52 H18" />
            <path d="M62 28 H70 M62 40 H70 M62 52 H70" />
          </g>
        )}
        <rect x="18" y="18" width="44" height="44" rx="7" fill={fill} />
        {inner && (
          <>
            <rect
              x="25"
              y="25"
              width="30"
              height="30"
              rx="4"
              fill="none"
              stroke={C.blueLight}
              strokeWidth="2.5"
            />
            <circle cx="49" cy="31" r="3.5" fill={C.orange} />
          </>
        )}
      </g>
    </g>
  );
}

export default function HeroIllustration({
  className = "",
}: {
  className?: string;
}) {
  const outputs: { y: number; kind: CardKind; color: string; from: number }[] =
    [
      { y: 84, kind: "check", color: C.blue, from: 208 },
      { y: 152, kind: "progress", color: C.blue, from: 222 },
      { y: 220, kind: "progress", color: C.green, from: 236 },
      { y: 288, kind: "box", color: C.blue, from: 250 },
      { y: 356, kind: "calendar", color: C.blue, from: 264 },
    ];

  return (
    <svg
      viewBox="0 0 640 450"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Small floating circles, flat */}
      <circle cx="440" cy="44" r="14" fill={C.blueLight} opacity="0.7" />
      <circle cx="246" cy="78" r="7" fill={C.blue} opacity="0.35" />
      <circle cx="446" cy="424" r="10" fill={C.blueLight} opacity="0.7" />
      <circle cx="252" cy="414" r="6" fill={C.blueLight} />

      {/* Input lines: from the messy pile into the cube */}
      <g
        stroke={C.lineDark}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      >
        <path
          className="hero-flow"
          d={`M90 92 C 170 100, 200 200, ${sx(256)} ${sy(212)}`}
        />
        <path
          className="hero-flow"
          d={`M212 112 C 240 130, 236 200, ${sx(258)} ${sy(224)}`}
        />
        <path
          className="hero-flow"
          d={`M80 190 C 160 196, 200 232, ${sx(258)} ${sy(236)}`}
        />
        <path
          className="hero-flow"
          d={`M152 214 C 200 220, 220 246, ${sx(258)} ${sy(248)}`}
        />
        <path
          className="hero-flow"
          d={`M168 318 C 214 310, 226 272, ${sx(258)} ${sy(262)}`}
        />
        <path
          className="hero-flow"
          d={`M96 390 C 190 380, 220 300, ${sx(258)} ${sy(274)}`}
        />
      </g>

      {/* Messy inputs: emails, documents and open questions, at odd angles */}
      <Envelope x={62} y={92} r={-10} />
      <Question x={142} y={78} size={30} />
      <Doc x={192} y={112} r={9} />
      <Envelope x={52} y={190} r={8} />
      <Doc x={128} y={214} r={-7} />
      <Question x={64} y={304} size={34} />
      <Envelope x={142} y={318} r={-8} />
      <Doc x={72} y={392} r={10} />
      <Question x={176} y={412} size={26} />

      {/* Flat ground shadow under the cube */}
      <ellipse cx="322" cy="372" rx="124" ry="20" fill={C.line} />

      {/* The cube, drawn at 80 px and shown 1.4 times larger around its middle */}
      <g transform={CUBE_SCALE}>
        {/* Cube faces */}
        <g stroke={C.white} strokeWidth="2.5" strokeLinejoin="round">
          <path d="M253 190 L322 230 L322 320 L253 280 Z" fill={C.blue} />
          <path d="M322 230 L391 190 L391 280 L322 320 Z" fill={C.navy} />
          <path d="M322 150 L391 190 L322 230 L253 190 Z" fill={C.blueLight} />
        </g>

        {/* Left face: the word AI */}
        <g transform={LEFT}>
          <text
            x="40"
            y="62"
            textAnchor="middle"
            fontSize="34"
            fontWeight="800"
            fill={C.white}
            fontFamily={FONT}
          >
            AI
          </text>
        </g>

        {/* Right face: circuit lines */}
        <g
          transform={RIGHT}
          stroke={C.blueLight}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        >
          <path d="M12 22 H38 V40 H68" />
          <path d="M12 58 H30 V72 H68" />
          <circle cx="12" cy="22" r="3.5" fill={C.blueLight} />
          <circle cx="68" cy="40" r="3.5" fill={C.blueLight} />
          <circle cx="12" cy="58" r="3.5" fill={C.blueLight} />
          <circle cx="68" cy="72" r="3.5" fill={C.blueLight} />
        </g>

        {/* The chip on top, slightly raised */}
        <Chip lift={0} fill={C.ink} inner={false} />
        <Chip lift={7} fill={C.navy} inner />
      </g>

      {/* Output lines: from the cube to each finished task */}
      <g strokeWidth="3.5" strokeLinecap="round" fill="none">
        {outputs.map((o) => (
          <path
            key={o.y}
            className="hero-flow"
            stroke={o.color}
            d={`M${sx(394)} ${sy(o.from)} C 444 ${sy(o.from)}, 432 ${o.y + 27}, 460 ${o.y + 27}`}
          />
        ))}
      </g>
      {outputs.map((o) => (
        <Head key={o.y} x={463} y={o.y + 27} color={o.color} />
      ))}

      {/* Finished tasks */}
      {outputs.map((o) => (
        <TaskCard key={o.y} y={o.y} kind={o.kind} />
      ))}
    </svg>
  );
}
