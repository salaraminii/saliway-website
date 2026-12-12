// Hero illustration (brand guide 7.1 and 7.4; layout from the client's mock-up 3, 2026-12-12):
// messy emails, documents and questions flow into one AI engine, and come out as neat, finished tasks.
// Flat, brand colors only, no gradients and no photo.
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: 'var(--color-primary)',
  blue: 'var(--color-secondary)',
  blueLight: 'var(--color-secondary-light)',
  orange: 'var(--color-accent)',
  bg: 'var(--color-bg)',
  line: 'var(--color-line)',
  lineDark: 'var(--color-on-dark-muted)',
  white: 'var(--color-white)',
  muted: 'var(--color-muted)',
  green: 'var(--color-success)',
};

function Envelope({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-38" y="-26" width="76" height="52" rx="8" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <path d="M-30 -18 L0 4 L30 -18" fill="none" stroke={C.blue} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Doc({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-28 -36 H14 L28 -22 V36 H-28 Z" fill={C.white} stroke={C.lineDark} strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 -36 V-22 H28" fill="none" stroke={C.lineDark} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-16 -10 H16 M-16 2 H16 M-16 14 H6" stroke={C.line} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

function Question({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={size} fill={C.bg} stroke={C.blueLight} strokeWidth="2" />
      <text
        y={size * 0.36}
        textAnchor="middle"
        fontSize={size * 1.05}
        fontWeight="800"
        fill={C.blue}
        fontFamily="var(--font-inter), sans-serif"
      >
        ?
      </text>
    </g>
  );
}

/** A finished task: green check, two text lines, and a small icon on the right. */
function TaskCard({ y, icon }: { y: number; icon: 'calendar' | 'box' | 'mail' | 'list' }) {
  return (
    <g transform={`translate(452 ${y})`}>
      <rect width="168" height="60" rx="14" fill={C.white} stroke={C.line} strokeWidth="2" />
      <circle cx="30" cy="30" r="14" fill={C.green} />
      <path d="M23 30 L28 35 L37 25" fill="none" stroke={C.white} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="56" y="20" width="62" height="8" rx="4" fill={C.lineDark} />
      <rect x="56" y="34" width="42" height="8" rx="4" fill={C.line} />
      {icon === 'calendar' && (
        <g transform="translate(132 16)">
          <rect width="24" height="26" rx="4" fill="none" stroke={C.blue} strokeWidth="3" />
          <path d="M0 9 H24 M7 -2 V4 M17 -2 V4" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {icon === 'box' && (
        <g transform="translate(132 18)">
          <rect width="24" height="24" rx="5" fill={C.blue} />
          <path d="M6 12 L10 16 L18 8" fill="none" stroke={C.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {icon === 'mail' && (
        <g transform="translate(130 20)">
          <rect width="28" height="20" rx="4" fill="none" stroke={C.blue} strokeWidth="3" />
          <path d="M3 3 L14 11 L25 3" fill="none" stroke={C.blue} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      )}
      {icon === 'list' && (
        <g transform="translate(132 18)" stroke={C.blue} strokeWidth="3" strokeLinecap="round">
          <path d="M0 3 H2 M8 3 H24 M0 12 H2 M8 12 H24 M0 21 H2 M8 21 H18" />
        </g>
      )}
    </g>
  );
}

/** Arrow head pointing right, at the end of an output line. */
function Head({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 8} ${y - 7} L${x} ${y} L${x - 8} ${y + 7}`} fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />;
}

export default function HeroIllustration({ className = '' }: { className?: string }) {
  const cards: { y: number; icon: 'calendar' | 'box' | 'mail' | 'list' }[] = [
    { y: 62, icon: 'mail' },
    { y: 150, icon: 'calendar' },
    { y: 238, icon: 'box' },
    { y: 326, icon: 'list' },
  ];
  return (
    <svg viewBox="0 0 640 450" className={className} aria-hidden="true" focusable="false">
      {/* Input lines: from the messy pile into the engine */}
      <g stroke={C.blueLight} strokeWidth="3" strokeLinecap="round" fill="none">
        <path className="hero-flow" d="M132 82 C 200 90, 210 190, 262 205" />
        <path className="hero-flow" d="M92 196 C 170 200, 200 222, 262 222" />
        <path className="hero-flow" d="M190 140 C 230 150, 230 200, 262 212" />
        <path className="hero-flow" d="M182 262 C 220 258, 230 240, 262 232" />
        <path className="hero-flow" d="M110 330 C 190 330, 210 260, 262 242" />
        <path className="hero-flow" d="M164 390 C 230 380, 230 270, 262 250" />
      </g>

      {/* Messy inputs: emails, documents and open questions, at odd angles */}
      <Envelope x={92} y={78} r={-12} />
      <Question x={190} y={136} size={20} />
      <Doc x={58} y={196} r={8} />
      <Question x={156} y={264} size={26} />
      <Envelope x={72} y={330} r={10} />
      <Doc x={134} y={392} r={-10} />

      {/* Output lines: from the engine to each finished task */}
      <g stroke={C.blue} strokeWidth="3" strokeLinecap="round" fill="none">
        <path className="hero-flow" d="M382 214 C 410 200, 410 92, 446 92" />
        <path className="hero-flow" d="M382 222 C 412 218, 414 180, 446 180" />
        <path className="hero-flow" d="M382 236 C 412 240, 414 268, 446 268" />
        <path className="hero-flow" d="M382 244 C 410 256, 410 356, 446 356" />
      </g>
      <Head x={448} y={92} />
      <Head x={448} y={180} />
      <Head x={448} y={268} />
      <Head x={448} y={356} />

      {/* The AI engine: a chip with pins, in the logo's navy, with one small orange dot */}
      <g stroke={C.blueLight} strokeWidth="4" strokeLinecap="round">
        <path d="M290 160 V172 M322 160 V172 M354 160 V172" />
        <path d="M290 288 V300 M322 288 V300 M354 288 V300" />
      </g>
      <rect x="262" y="170" width="120" height="120" rx="26" fill={C.navy} />
      <rect x="276" y="184" width="92" height="92" rx="18" fill="none" stroke={C.blue} strokeWidth="3" />
      <text
        x="322"
        y="244"
        textAnchor="middle"
        fontSize="40"
        fontWeight="800"
        fill={C.white}
        fontFamily="var(--font-inter), sans-serif"
      >
        AI
      </text>
      <circle cx="356" cy="196" r="7" fill={C.orange} />

      {/* Finished tasks */}
      {cards.map((c) => (
        <TaskCard key={c.y} y={c.y} icon={c.icon} />
      ))}
    </svg>
  );
}
