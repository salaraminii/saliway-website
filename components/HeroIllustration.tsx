// Hero illustration (brand guide 7.1 and 7.4; shape from the client's mock-up 4, redesigned 2026-12-12):
// emails, documents and open questions flow through one entry point into an AI cube,
// and come out of one exit point as neat, finished tasks.
// Flat, brand colors only: no gradients, no glow, no product names.
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: 'var(--color-primary)',
  ink: 'var(--color-ink)',
  blue: 'var(--color-secondary)',
  blueLight: 'var(--color-secondary-light)',
  orange: 'var(--color-accent)',
  line: 'var(--color-line)',
  lineDark: 'var(--color-on-dark-muted)',
  white: 'var(--color-white)',
  green: 'var(--color-success)',
};

const FONT = 'var(--font-inter), sans-serif';

// Cube geometry: top corner (320,100), side corners (234,150) and (406,150), front corner (320,200),
// faces 100 px high. Each face has its own matrix so shapes can be drawn on it as on a flat square.
const TOP = 'matrix(0.86 0.5 -0.86 0.5 320 100)'; // local 100 x 100
const LEFT = 'matrix(0.86 0.5 0 1 234 150)'; // local 100 wide, 100 high
const RIGHT = 'matrix(0.86 -0.5 0 1 320 200)'; // local 100 wide, 100 high

// Where the lines go in (left face) and come out (right face).
const IN = { x: 242, y: 229 };
const OUT = { x: 398, y: 229 };

function Envelope({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-28" y="-20" width="56" height="40" rx="7" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <path d="M-21 -13 L0 3 L21 -13" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Doc({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-20 -26 H9 L20 -15 V26 H-20 Z" fill={C.white} stroke={C.lineDark} strokeWidth="2" strokeLinejoin="round" />
      <path d="M9 -26 V-15 H20" fill="none" stroke={C.lineDark} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-11 -5 H11 M-11 4 H11 M-11 13 H3" stroke={C.line} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

function Question({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="19" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <text y="7" textAnchor="middle" fontSize="21" fontWeight="800" fill={C.blue} fontFamily={FONT}>
        ?
      </text>
    </g>
  );
}

type CardKind = 'check' | 'progress' | 'checkbox' | 'calendar';

/** A finished task (client mock-up 1, 2026-12-12): green check, a ticked box or a calendar,
 *  a title line and a second line or a progress bar. A flat offset shape under it gives a little depth. */
function TaskCard({ cy, kind, fill = 56 }: { cy: number; kind: CardKind; fill?: number }) {
  const h = 48;
  return (
    <g transform={`translate(470 ${cy - h / 2})`}>
      <rect y="4" width="158" height={h} rx="13" fill={C.line} />
      <rect width="158" height={h} rx="13" fill={C.white} stroke={C.line} strokeWidth="2" />
      {kind === 'calendar' && (
        <g transform="translate(13 12)">
          <rect width="24" height="24" rx="6" fill={C.blue} />
          <path d="M0 8 H24" stroke={C.white} strokeWidth="2.5" />
          <circle cx="7.5" cy="15.5" r="2.3" fill={C.white} />
          <circle cx="16.5" cy="15.5" r="2.3" fill={C.white} />
        </g>
      )}
      {kind === 'checkbox' && (
        <g transform="translate(13 12)">
          <rect width="24" height="24" rx="6" fill={C.white} stroke={C.blue} strokeWidth="2.5" />
          <path d="M6.5 12 L10.5 16 L18 8" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {(kind === 'check' || kind === 'progress') && (
        <g>
          <circle cx="25" cy="24" r="12" fill={C.green} />
          <path d="M19.5 24 L23.5 28 L30.5 20.5" fill="none" stroke={C.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      <rect x="50" y="14" width="90" height="7.5" rx="3.75" fill={C.lineDark} />
      {kind === 'progress' ? (
        <>
          <rect x="50" y="28" width="90" height="7" rx="3.5" fill={C.line} />
          <rect x="50" y="28" width={fill} height="7" rx="3.5" fill={C.green} />
        </>
      ) : (
        <rect x="50" y="28" width="56" height="7" rx="3.5" fill={C.line} />
      )}
    </g>
  );
}

/** A small four-point star. */
function Sparkle({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  const a = s * 0.18;
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 ${-s} Q${a} ${-a} ${s} 0 Q${a} ${a} 0 ${s} Q${-a} ${a} ${-s} 0 Q${-a} ${-a} 0 ${-s} Z`}
      fill={color}
    />
  );
}

/** The AI chip on the top face, raised a little, with pins on every side and the logo's orange dot. */
function Chip() {
  const body = (fill: string, lift: number, details: boolean) => (
    <g transform={`translate(0 ${-lift})`}>
      <g transform={TOP}>
        {details && (
          <g stroke={C.navy} strokeWidth="4" strokeLinecap="round">
            <path d="M36 14 V24 M50 14 V24 M64 14 V24" />
            <path d="M36 76 V86 M50 76 V86 M64 76 V86" />
            <path d="M14 36 H24 M14 50 H24 M14 64 H24" />
            <path d="M76 36 H86 M76 50 H86 M76 64 H86" />
          </g>
        )}
        <rect x="24" y="24" width="52" height="52" rx="9" fill={fill} />
        {details && (
          <>
            <rect x="33" y="33" width="34" height="34" rx="5" fill="none" stroke={C.blueLight} strokeWidth="3" />
            <circle cx="59" cy="41" r="4" fill={C.orange} />
          </>
        )}
      </g>
    </g>
  );
  return (
    <>
      {body(C.ink, 0, false)}
      {body(C.navy, 8, true)}
    </>
  );
}

/** A smooth S-curve from the right edge of an input to the entry point. */
function curveIn(x: number, y: number) {
  const mid = x + (IN.x - x) / 2;
  return `M${x} ${y} C ${mid} ${y}, ${mid} ${IN.y}, ${IN.x} ${IN.y}`;
}

export default function HeroIllustration({ className = '' }: { className?: string }) {
  // Inputs on the left, in two loose columns, all flowing to one entry point.
  const inputs = [
    { x: 74, y: 86, el: <Envelope x={74} y={86} r={-8} /> },
    { x: 158, y: 128, el: <Question x={158} y={128} /> },
    { x: 66, y: 194, el: <Doc x={66} y={194} r={6} /> },
    { x: 160, y: 246, el: <Envelope x={160} y={246} r={7} /> },
    { x: 70, y: 304, el: <Question x={70} y={304} /> },
    { x: 156, y: 362, el: <Doc x={156} y={362} r={-6} /> },
  ];
  // Five finished tasks on the right, evenly around the exit point (as in the client's mock-up 1).
  const outputs: { cy: number; kind: CardKind; color: string; fill?: number }[] = [
    { cy: OUT.y - 132, kind: 'check', color: C.blue },
    { cy: OUT.y - 66, kind: 'progress', color: C.blue, fill: 62 },
    { cy: OUT.y, kind: 'progress', color: C.green, fill: 76 },
    { cy: OUT.y + 66, kind: 'checkbox', color: C.blue },
    { cy: OUT.y + 132, kind: 'calendar', color: C.blue },
  ];

  return (
    <svg viewBox="34 52 600 350" className={className} aria-hidden="true" focusable="false">
      {/* One flat circle behind the cube, two small dots and two sparkles (flat, as round shapes in mock-up 1) */}
      <circle cx="320" cy="204" r="128" fill={C.blueLight} opacity="0.18" />
      <circle cx="414" cy="92" r="11" fill={C.blueLight} opacity="0.7" />
      <circle cx="232" cy="330" r="7" fill={C.blueLight} opacity="0.7" />
      <Sparkle x={262} y={86} s={9} color={C.blue} />
      <Sparkle x={388} y={318} s={7} color={C.blue} />

      {/* Input lines into the entry point */}
      <g stroke={C.lineDark} strokeWidth="2.5" strokeLinecap="round" fill="none">
        {inputs.map((i) => (
          <path
            key={`${i.x}-${i.y}`}
            className="hero-flow"
            d={curveIn(i.x + 30, i.y)}
          />
        ))}
      </g>
      {inputs.map((i) => (
        <g key={`el-${i.x}-${i.y}`}>{i.el}</g>
      ))}

      {/* Ground: a flat shadow and a ring */}
      <ellipse cx="320" cy="306" rx="112" ry="20" fill={C.line} />

      {/* The cube */}
      <g stroke={C.white} strokeWidth="3" strokeLinejoin="round">
        <path d="M234 150 L320 200 L320 300 L234 250 Z" fill={C.blue} />
        <path d="M320 200 L406 150 L406 250 L320 300 Z" fill={C.navy} />
        <path d="M320 100 L406 150 L320 200 L234 150 Z" fill={C.blueLight} />
      </g>

      {/* Left face: the word AI */}
      <g transform={LEFT}>
        <text x="54" y="70" textAnchor="middle" fontSize="42" fontWeight="800" fill={C.white} fontFamily={FONT}>
          AI
        </text>
      </g>

      {/* Right face: two tidy circuit lines */}
      <g transform={RIGHT} stroke={C.blueLight} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.9">
        <path d="M18 30 H46 V50 H80" />
        <path d="M18 68 H36 V82 H80" />
        <circle cx="18" cy="30" r="4" fill={C.blueLight} />
        <circle cx="18" cy="68" r="4" fill={C.blueLight} />
      </g>

      <Chip />

      {/* Output lines from the exit point to each task */}
      <g strokeWidth="3.5" strokeLinecap="round" fill="none">
        {outputs.map((o) => (
          <path
            key={o.cy}
            className="hero-flow"
            stroke={o.color}
            d={`M${OUT.x} ${OUT.y} C ${OUT.x + 40} ${OUT.y}, 424 ${o.cy}, 458 ${o.cy}`}
          />
        ))}
      </g>
      {outputs.map((o) => (
        <path
          key={`head-${o.cy}`}
          d={`M452 ${o.cy - 7} L461 ${o.cy} L452 ${o.cy + 7}`}
          fill="none"
          stroke={o.color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Entry and exit points */}
      <circle cx={IN.x} cy={IN.y} r="6" fill={C.white} stroke={C.navy} strokeWidth="3" />
      <circle cx={OUT.x} cy={OUT.y} r="6" fill={C.white} stroke={C.blueLight} strokeWidth="3" />

      {outputs.map((o) => (
        <TaskCard key={`card-${o.cy}`} cy={o.cy} kind={o.kind} fill={o.fill} />
      ))}
    </svg>
  );
}
