// Hero illustration (brand guide 7.1 and 7.4; layout idea from the client's mock-up, 2026-12-12):
// a laptop seen from the side, showing one simple automation: an email comes in, the task is sorted,
// a person approves. Flat, brand colors only, no gradients and no photo.
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: 'var(--color-primary)',
  blue: 'var(--color-secondary)',
  blueLight: 'var(--color-secondary-light)',
  bg: 'var(--color-bg)',
  line: 'var(--color-line)',
  lineDark: 'var(--color-on-dark-muted)',
  white: 'var(--color-white)',
  muted: 'var(--color-muted)',
  green: 'var(--color-success)',
};

/** A dashed arrow between two cards (screen coordinates before the tilt). */
function Arrow({ x }: { x: number }) {
  return (
    <g>
      <path className="hero-flow" d={`M${x} 200 H${x + 26}`} stroke={C.blueLight} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d={`M${x + 22} 193 L${x + 30} 200 L${x + 22} 207`} stroke={C.blueLight} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

export default function HeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 680 500" className={className} aria-hidden="true" focusable="false">
      {/* Keyboard deck, drawn first so the screen sits on top of it */}
      <path d="M118 408 L602 350 L668 386 L66 456 Z" fill={C.lineDark} />
      <path d="M66 456 L668 386 L668 396 L70 468 Z" fill={C.muted} />
      <path d="M250 414 L430 393 L446 402 L262 424 Z" fill={C.muted} opacity="0.5" />

      {/* The screen, tilted: the right side is further away */}
      <g transform="matrix(1 -0.12 0 1 0 40)">
        <rect x="118" y="70" width="484" height="312" rx="22" fill={C.navy} />
        <rect x="132" y="84" width="456" height="284" rx="12" fill={C.white} />

        {/* Browser bar */}
        <circle cx="156" cy="106" r="5" fill={C.line} />
        <circle cx="174" cy="106" r="5" fill={C.line} />
        <circle cx="192" cy="106" r="5" fill={C.line} />
        <circle cx="540" cy="106" r="5" fill={C.line} />
        <circle cx="558" cy="106" r="5" fill={C.blue} />

        {/* Step 1: an email comes in */}
        <rect x="162" y="150" width="100" height="100" rx="16" fill={C.bg} stroke={C.line} strokeWidth="2" />
        <rect x="190" y="182" width="44" height="34" rx="6" fill="none" stroke={C.blue} strokeWidth="4" />
        <path d="M192 186 L212 202 L232 186" fill="none" stroke={C.blue} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <Arrow x={270} />

        {/* Step 2: the task is sorted */}
        <rect x="310" y="150" width="100" height="100" rx="16" fill={C.bg} stroke={C.line} strokeWidth="2" />
        <circle cx="334" cy="182" r="4" fill={C.blue} />
        <circle cx="334" cy="200" r="4" fill={C.blue} />
        <circle cx="334" cy="218" r="4" fill={C.blue} />
        <path d="M346 182 H386 M346 200 H386 M346 218 H374" stroke={C.blue} strokeWidth="4" strokeLinecap="round" />
        <Arrow x={418} />

        {/* Step 3: a person approves */}
        <rect x="458" y="150" width="100" height="100" rx="16" fill={C.bg} stroke={C.line} strokeWidth="2" />
        <circle cx="508" cy="200" r="27" fill="none" stroke={C.green} strokeWidth="4" />
        <path d="M494 200 L504 210 L523 190" fill="none" stroke={C.green} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Result rows and an "approve" button */}
        <rect x="162" y="282" width="230" height="12" rx="6" fill={C.line} />
        <rect x="162" y="306" width="180" height="12" rx="6" fill={C.line} />
        <rect x="162" y="330" width="140" height="12" rx="6" fill={C.line} />
        <rect x="458" y="296" width="100" height="38" rx="10" fill={C.blueLight} />
        <rect x="478" y="311" width="60" height="8" rx="4" fill={C.white} />
      </g>
    </svg>
  );
}
