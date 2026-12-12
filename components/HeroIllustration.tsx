// Hero picture, drawn like the client's mock-up 1 (client decision 2026-12-12: "exactly like the picture").
// Emails, documents and open questions flow into a glass AI cube and come out as five finished tasks.
// Brand guide 7.6: this picture alone may use glass, soft glow, gradients and violet; its extra colors
// are listed there and checked by `npm run check:content`. The cube labels are texts (drafts flow).
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: '#0F1B33',
  white: '#FFFFFF',
  blueLight: '#93C5FD',
  line: '#E2E8F0',
  lineDark: '#CBD5E1',
  muted: '#64748B',
  orange: '#F59E0B',
  violet: '#8B5CF6',
  violetLight: '#C4B5FD',
  violetPale: '#DDD6FE',
  indigoLight: '#A5B4FC',
  blue: '#3B82F6',
  bluePale: '#DBEAFE',
  green: '#22C55E',
  greenDark: '#16A34A',
  peach: '#FDBA74',
};

const FONT = 'var(--font-inter), sans-serif';

// Cube corners: top, left, right, centre, left-bottom, right-bottom, bottom.
const P = { t: [325, 105], l: [240, 148], r: [410, 148], c: [325, 190], lb: [240, 265], rb: [410, 265], b: [325, 307] } as const;
const pts = (...keys: (keyof typeof P)[]) => keys.map((k) => P[k].join(',')).join(' ');

// Each face has its own matrix, so shapes can be drawn on it as on a flat 100 x 100 square.
const TOP = 'matrix(0.85 0.43 -0.85 0.425 325 105)';
const LEFT = 'matrix(0.85 0.42 0 1.17 240 148)';
const RIGHT = 'matrix(0.85 -0.42 0 1.17 325 190)';

const OUTLINE = { stroke: C.muted, strokeOpacity: 0.7, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

function Envelope({ x, y, r, open = false }: { x: number; y: number; r: number; open?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      {open && (
        <g>
          <rect x="-17" y="-30" width="34" height="30" rx="3" fill={C.white} {...OUTLINE} />
          <path d="M-10 -21 H10 M-10 -14 H6" {...OUTLINE} strokeWidth={1.6} />
        </g>
      )}
      <rect x="-25" y="-17" width="50" height="34" rx="4" fill={C.white} {...OUTLINE} />
      <path d="M-22 -14 L0 3 L22 -14" fill="none" {...OUTLINE} />
      <path d="M-22 14 L-7 2 M22 14 L7 2" fill="none" {...OUTLINE} strokeWidth={1.5} />
    </g>
  );
}

function Doc({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-21 -27 H8 L21 -14 V27 H-21 Z" fill={C.white} {...OUTLINE} />
      <path d="M8 -27 V-14 H21" fill="none" {...OUTLINE} />
      <path d="M-13 -10 H12 M-13 -1 H12 M-13 8 H12 M-13 17 H4" {...OUTLINE} strokeWidth={1.8} />
    </g>
  );
}

/** A document with a small loop diagram on it (blue box, orange dots), as in the mock-up. */
function FlowDoc({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 -28 H9 L22 -15 V28 H-22 Z" fill={C.white} {...OUTLINE} />
      <path d="M9 -28 V-15 H22" fill="none" {...OUTLINE} />
      <rect x="-13" y="-15" width="11" height="11" rx="3" fill="none" stroke={C.blue} strokeWidth="2" />
      <path d="M2 -9 C 12 -9, 12 6, 2 8 C -8 10, -10 0, -2 -2" fill="none" {...OUTLINE} strokeWidth={1.8} />
      <circle cx="9" cy="14" r="3.2" fill={C.orange} />
      <circle cx="-9" cy="15" r="2.6" fill={C.orange} opacity="0.7" />
    </g>
  );
}

function Question({ x, y, size, r }: { x: number; y: number; size: number; r: number }) {
  return (
    <text
      x={x}
      y={y}
      transform={`rotate(${r} ${x} ${y})`}
      textAnchor="middle"
      fontSize={size}
      fontWeight="800"
      fill={C.muted}
      fillOpacity="0.6"
      fontFamily={FONT}
    >
      ?
    </text>
  );
}

/** A small filled arrow head, tip at (x, y), pointing along the angle in degrees. */
function Head({ x, y, angle, color, opacity = 1, size = 9 }: { x: number; y: number; angle: number; color: string; opacity?: number; size?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${angle})`}
      d={`M0 0 L${-size} ${-size * 0.62} L${-size} ${size * 0.62} Z`}
      fill={color}
      fillOpacity={opacity}
    />
  );
}

/** A chip panel on a cube face: pins on every side, a big first word and the rest small under it. */
function FacePanel({ matrix, fill, label, stack }: { matrix: string; fill: string; label: string; stack: boolean }) {
  const [first, ...rest] = label.split(' ');
  const lines = stack ? rest : [rest.join(' ')];
  const short = first.length <= 3;
  const bigY = short ? 50 : 46;
  return (
    <g transform={matrix}>
      <g fill={C.violetPale}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x="7" y={23 + i * 10} width="5" height="2.4" rx="1" />
            <rect x="88" y={23 + i * 10} width="5" height="2.4" rx="1" />
            <rect x={23 + i * 11} y="11" width="2.4" height="5" rx="1" />
            <rect x={23 + i * 11} y="86" width="2.4" height="5" rx="1" />
          </g>
        ))}
      </g>
      <rect x="12" y="16" width="76" height="70" rx="7" fill={fill} stroke={C.violetPale} strokeWidth="1.2" />
      <rect x="16" y="20" width="68" height="62" rx="5" fill="none" stroke={C.white} strokeOpacity="0.35" strokeWidth="1" />
      <text x="50" y={bigY} textAnchor="middle" fontSize={short ? 28 : 13} fontWeight="800" fill={C.white} fontFamily={FONT}>
        {first}
      </text>
      {lines.map((line, i) => (
        <text
          key={line}
          x="50"
          y={bigY + (short ? 13 : 15) + i * 10}
          textAnchor="middle"
          fontSize={short ? 8.5 : 10}
          fontWeight="600"
          fill={C.white}
          fillOpacity="0.95"
          fontFamily={FONT}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

/** The glowing chip on the top face, raised a little. */
function TopChip() {
  const pins = [0, 1, 2, 3, 4];
  return (
    <g>
      <g transform="translate(0 6)" opacity="0.35">
        <g transform={TOP}>
          <rect x="26" y="26" width="48" height="48" rx="7" fill={C.navy} />
        </g>
      </g>
      <g transform="translate(0 -4)">
        <g transform={TOP}>
          <g fill={C.violet}>
            {pins.map((i) => (
              <g key={i}>
                <rect x={31 + i * 9} y="18" width="3" height="8" rx="1.2" />
                <rect x={31 + i * 9} y="74" width="3" height="8" rx="1.2" />
                <rect x="18" y={31 + i * 9} width="8" height="3" rx="1.2" />
                <rect x="74" y={31 + i * 9} width="8" height="3" rx="1.2" />
              </g>
            ))}
          </g>
          <rect x="26" y="26" width="48" height="48" rx="7" fill="url(#hero-chip)" stroke={C.violetPale} strokeWidth="1.2" />
          <rect x="35" y="35" width="30" height="30" rx="4" fill="url(#hero-chip-light)" />
          <rect x="35" y="35" width="30" height="30" rx="4" fill="none" stroke={C.white} strokeWidth="1.2" />
        </g>
      </g>
    </g>
  );
}

type CardKind = 'check' | 'progress' | 'checkbox' | 'calendar';

/** A finished task: icon, a title line and a second line or a green progress bar. */
function TaskCard({ cy, kind, fill = 44 }: { cy: number; kind: CardKind; fill?: number }) {
  const x = 500;
  return (
    <g>
      <rect x={x} y={cy - 23} width="132" height="46" rx="9" fill={C.white} stroke={C.line} strokeWidth="1" filter="url(#hero-card-shadow)" />
      <g transform={`translate(${x + 21} ${cy})`}>
        {(kind === 'check' || kind === 'progress') && (
          <>
            <circle r="10.5" fill={C.greenDark} />
            <path d="M-5 0.5 L-1.5 4 L5 -3.5" fill="none" stroke={C.white} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {kind === 'checkbox' && (
          <>
            <rect x="-10" y="-10" width="20" height="20" rx="4" fill={C.white} stroke={C.violet} strokeWidth="2.2" />
            <path d="M-5 0 L-1.5 3.5 L6 -5" fill="none" stroke={C.violet} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {kind === 'calendar' && (
          <>
            <rect x="-10" y="-8" width="20" height="19" rx="3.5" fill={C.white} stroke={C.violet} strokeWidth="2.2" />
            <path d="M-10 -2.5 H10 M-5 -11 V-6 M5 -11 V-6" stroke={C.violet} strokeWidth="2.2" strokeLinecap="round" />
            <g fill={C.violet}>
              <rect x="-6" y="1.5" width="3.6" height="3.2" rx="0.8" />
              <rect x="-1.8" y="1.5" width="3.6" height="3.2" rx="0.8" />
              <rect x="2.4" y="1.5" width="3.6" height="3.2" rx="0.8" />
              <rect x="-6" y="6" width="3.6" height="3.2" rx="0.8" />
            </g>
          </>
        )}
      </g>
      <rect x={x + 40} y={cy - 10} width="76" height="6.5" rx="3.25" fill={C.lineDark} />
      {kind === 'progress' ? (
        <>
          <rect x={x + 40} y={cy + 4} width="76" height="6" rx="3" fill={C.line} />
          <rect x={x + 40} y={cy + 4} width={fill} height="6" rx="3" fill={C.green} />
        </>
      ) : (
        <rect x={x + 40} y={cy + 4} width="50" height="6" rx="3" fill={C.line} />
      )}
    </g>
  );
}

export default function HeroIllustration({ className = '', labels }: { className?: string; labels: { hub: string; engine: string } }) {
  // Gray lines from the inputs into the left face of the cube (tip and angle of the arrow head).
  const inputs: { d: string; tip: [number, number]; angle: number }[] = [
    { d: 'M90 112 C 140 110, 150 150, 190 160 S 222 170, 230 171', tip: [238, 173], angle: 12 },
    { d: 'M176 108 C 205 116, 205 148, 230 158', tip: [238, 161], angle: 24 },
    { d: 'M142 150 C 172 152, 192 186, 230 188', tip: [238, 188], angle: 3 },
    { d: 'M82 202 C 108 192, 126 224, 110 230 C 96 236, 92 214, 118 208 C 160 200, 192 206, 230 204', tip: [238, 204], angle: -3 },
    { d: 'M174 250 C 200 244, 208 224, 230 220', tip: [238, 219], angle: -6 },
    { d: 'M98 318 C 140 304, 176 254, 230 238', tip: [238, 236], angle: -16 },
    { d: 'M180 312 C 206 292, 214 262, 230 252', tip: [238, 248], angle: -24 },
  ];
  // Five finished tasks, each with its own arrow color (as in the mock-up).
  const outputs: { y0: number; cy: number; color: string; grad: string; kind: CardKind; fill?: number }[] = [
    { y0: 182, cy: 82, color: C.violet, grad: 'hero-arrow-violet', kind: 'check' },
    { y0: 196, cy: 144, color: C.blue, grad: 'hero-arrow-blue', kind: 'progress', fill: 44 },
    { y0: 210, cy: 207, color: C.green, grad: 'hero-arrow-green', kind: 'progress', fill: 60 },
    { y0: 224, cy: 270, color: C.violet, grad: 'hero-arrow-violet', kind: 'checkbox' },
    { y0: 238, cy: 333, color: C.blue, grad: 'hero-arrow-blue', kind: 'calendar' },
  ];

  return (
    <svg viewBox="0 0 640 400" className={className} style={{ overflow: 'visible' }} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hero-glow-violet">
          <stop offset="0" stopColor={C.violetLight} stopOpacity="0.6" />
          <stop offset="1" stopColor={C.violetLight} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-glow-peach">
          <stop offset="0" stopColor={C.peach} stopOpacity="0.4" />
          <stop offset="1" stopColor={C.peach} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-glow-blue">
          <stop offset="0" stopColor={C.blueLight} stopOpacity="0.45" />
          <stop offset="1" stopColor={C.blueLight} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hero-face-left" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.bluePale} />
          <stop offset="1" stopColor={C.violetLight} />
        </linearGradient>
        <linearGradient id="hero-face-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.violetLight} />
          <stop offset="1" stopColor={C.indigoLight} />
        </linearGradient>
        <linearGradient id="hero-face-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.white} />
          <stop offset="1" stopColor={C.bluePale} />
        </linearGradient>
        <linearGradient id="hero-panel-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.blue} />
          <stop offset="1" stopColor={C.violet} />
        </linearGradient>
        <linearGradient id="hero-panel-right" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.violet} />
          <stop offset="1" stopColor={C.blue} />
        </linearGradient>
        <linearGradient id="hero-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.violet} />
          <stop offset="1" stopColor={C.blue} />
        </linearGradient>
        <radialGradient id="hero-chip-light">
          <stop offset="0" stopColor={C.white} />
          <stop offset="0.55" stopColor={C.bluePale} />
          <stop offset="1" stopColor={C.blueLight} />
        </radialGradient>
        <radialGradient id="hero-sphere" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor={C.white} />
          <stop offset="0.35" stopColor={C.violetPale} />
          <stop offset="0.8" stopColor={C.indigoLight} />
          <stop offset="1" stopColor={C.violet} stopOpacity="0.8" />
        </radialGradient>
        {[
          ['hero-arrow-violet', C.violet],
          ['hero-arrow-blue', C.blue],
          ['hero-arrow-green', C.green],
        ].map(([id, color]) => (
          <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="414" y1="0" x2="490" y2="0">
            <stop offset="0" stopColor={color} stopOpacity="0.35" />
            <stop offset="1" stopColor={color} />
          </linearGradient>
        ))}
        <filter id="hero-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="hero-blur-small" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="hero-card-shadow" x="-20%" y="-30%" width="140%" height="180%">
          <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor={C.navy} floodOpacity="0.08" />
        </filter>
      </defs>

      {/* Soft light behind everything: violet around the cube, peach below it, blue to the right */}
      <ellipse cx="340" cy="175" rx="200" ry="175" fill="url(#hero-glow-violet)" />
      <circle cx="245" cy="300" r="120" fill="url(#hero-glow-peach)" />
      <circle cx="455" cy="250" r="135" fill="url(#hero-glow-blue)" />

      {/* Lines into the cube */}
      <g fill="none" stroke={C.lineDark} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {inputs.map((i) => (
          <path key={i.d} d={i.d} />
        ))}
      </g>
      {inputs.map((i) => (
        <Head key={`h${i.d}`} x={i.tip[0]} y={i.tip[1]} angle={i.angle} color={C.muted} opacity={0.55} />
      ))}
      {/* Small paper scraps on the lines */}
      <rect x="-5" y="-5" width="10" height="10" transform="translate(204 150) rotate(45)" fill={C.white} {...OUTLINE} strokeWidth={1.6} />
      <rect x="-5" y="-5" width="10" height="10" transform="translate(206 268) rotate(30)" fill={C.white} {...OUTLINE} strokeWidth={1.6} />
      <circle cx="184" cy="146" r="4" fill={C.white} {...OUTLINE} strokeWidth={1.6} />

      {/* Emails, documents and open questions */}
      <Question x={105} y={78} size={30} r={10} />
      <Doc x={150} y={82} r={-12} />
      <Envelope x={62} y={108} r={-14} open />
      <Envelope x={114} y={150} r={6} />
      <Envelope x={54} y={204} r={-22} open />
      <FlowDoc x={150} y={252} />
      <Question x={40} y={272} size={30} r={-8} />
      <Question x={118} y={308} size={22} r={12} />
      <Envelope x={72} y={322} r={-12} />
      <Doc x={158} y={318} r={12} />

      {/* Glow behind the cube and under it */}
      <polygon points={pts('t', 'r', 'rb', 'b', 'lb', 'l')} fill={C.indigoLight} opacity="0.55" filter="url(#hero-blur)" />
      <ellipse cx="325" cy="322" rx="92" ry="16" fill={C.indigoLight} opacity="0.5" filter="url(#hero-blur)" />

      {/* Light lines down from the cube */}
      <g stroke={C.blueLight} strokeWidth="2" strokeLinecap="round" opacity="0.85">
        {[
          [282, 344],
          [300, 352],
          [318, 340],
          [334, 356],
          [350, 344],
          [368, 336],
        ].map(([x, y]) => (
          <g key={x}>
            <path d={`M${x} 280 V${y}`} />
            <circle cx={x} cy={y + 4} r="2.4" fill={C.blueLight} stroke="none" />
          </g>
        ))}
      </g>

      {/* The glass cube */}
      <polygon points={pts('l', 'c', 'b', 'lb')} fill="url(#hero-face-left)" opacity="0.92" />
      <polygon points={pts('c', 'r', 'rb', 'b')} fill="url(#hero-face-right)" opacity="0.92" />
      <polygon points={pts('t', 'r', 'c', 'l')} fill="url(#hero-face-top)" opacity="0.95" />

      {/* Faint circuit traces on the glass */}
      <g fill="none" stroke={C.white} strokeOpacity="0.6" strokeWidth="1.2" strokeLinecap="round">
        <g transform={LEFT}>
          <path d="M4 94 H20 V97 M80 94 H96 M4 8 H14" />
        </g>
        <g transform={RIGHT}>
          <path d="M4 94 H22 M78 8 H96 V12 M84 94 H96" />
        </g>
      </g>

      <FacePanel matrix={LEFT} fill="url(#hero-panel-left)" label={labels.hub} stack />
      <FacePanel matrix={RIGHT} fill="url(#hero-panel-right)" label={labels.engine} stack={false} />

      {/* Bright glass edges */}
      <g fill="none" stroke={C.white} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        <polygon points={pts('t', 'r', 'rb', 'b', 'lb', 'l')} />
        <polyline points={pts('l', 'c', 'r')} />
        <polyline points={pts('c', 'b')} />
      </g>
      <polygon points={pts('t', 'r', 'rb', 'b', 'lb', 'l')} fill="none" stroke={C.indigoLight} strokeWidth="1" strokeOpacity="0.8" />

      {/* Glowing chip on top, with light rising from it */}
      <circle cx="325" cy="140" r="26" fill={C.blueLight} opacity="0.7" filter="url(#hero-blur-small)" />
      <TopChip />
      <g stroke={C.blueLight} strokeWidth="1.5" strokeLinecap="round" opacity="0.6">
        <path d="M316 72 V100 M334 60 V96 M325 44 V84" />
      </g>
      <g fill={C.blueLight}>
        <circle cx="300" cy="64" r="2" />
        <circle cx="312" cy="46" r="1.6" />
        <circle cx="340" cy="50" r="2.2" />
        <circle cx="354" cy="76" r="1.8" />
        <circle cx="326" cy="30" r="1.5" />
        <circle cx="290" cy="88" r="1.5" />
        <circle cx="362" cy="96" r="1.4" />
      </g>

      {/* Glossy spheres */}
      <circle cx="420" cy="44" r="17" fill="url(#hero-sphere)" />
      <circle cx="240" cy="93" r="7" fill="url(#hero-sphere)" />
      <circle cx="403" cy="349" r="15" fill="url(#hero-sphere)" />
      <circle cx="246" cy="338" r="5.5" fill="url(#hero-sphere)" />

      {/* Arrows out to the finished tasks */}
      <g fill="none" strokeWidth="5" strokeLinecap="round">
        {outputs.map((o) => (
          <path key={o.cy} d={`M414 ${o.y0} C 452 ${o.y0}, 452 ${o.cy}, 488 ${o.cy}`} stroke={`url(#${o.grad})`} />
        ))}
      </g>
      {outputs.map((o) => (
        <Head key={`o${o.cy}`} x={498} y={o.cy} angle={0} color={o.color} size={12} />
      ))}

      {outputs.map((o) => (
        <TaskCard key={`card-${o.cy}`} cy={o.cy} kind={o.kind} fill={o.fill} />
      ))}
    </svg>
  );
}
