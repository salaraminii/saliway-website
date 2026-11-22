// Hero illustration (brand guide 7.1 and 7.4): a laptop showing one simple automation.
// Flat, brand colors only, no gradients. Dots joined by a line, ending in one orange dot (from the logo).
// Decorative: the hero text already says what it shows, so screen readers skip it.
const C = {
  navy: 'var(--color-primary)',
  blue: 'var(--color-secondary)',
  blueLight: 'var(--color-secondary-light)',
  orange: 'var(--color-accent)',
  bg: 'var(--color-bg)',
  line: 'var(--color-line)',
  white: 'var(--color-white)',
  muted: 'var(--color-muted)',
  green: 'var(--color-success)',
};

export default function HeroIllustration({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 400" className={className} aria-hidden="true" focusable="false">
      {/* Laptop screen */}
      <rect x="40" y="20" width="480" height="300" rx="18" fill={C.navy} />
      <rect x="54" y="34" width="452" height="272" rx="10" fill={C.white} />
      <rect x="54" y="34" width="452" height="36" rx="10" fill={C.bg} />
      <rect x="54" y="60" width="452" height="10" fill={C.bg} />
      <circle cx="76" cy="52" r="5" fill={C.line} />
      <circle cx="94" cy="52" r="5" fill={C.line} />
      <circle cx="112" cy="52" r="5" fill={C.line} />

      {/* Connectors between the three steps */}
      <path className="hero-flow" d="M178 160 H230" stroke={C.blue} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path className="hero-flow" d="M330 160 H382" stroke={C.blue} strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* Step 1: an email comes in */}
      <rect x="78" y="112" width="100" height="96" rx="14" fill={C.bg} stroke={C.line} strokeWidth="2" />
      <rect x="106" y="142" width="44" height="32" rx="5" fill="none" stroke={C.blue} strokeWidth="3" />
      <path d="M108 145 L128 161 L148 145" fill="none" stroke={C.blue} strokeWidth="3" strokeLinejoin="round" />

      {/* Step 2: the task is sorted (list lines) */}
      <rect x="230" y="112" width="100" height="96" rx="14" fill={C.bg} stroke={C.line} strokeWidth="2" />
      <path d="M258 142 H302 M258 158 H302 M258 174 H288" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <circle cx="250" cy="142" r="3" fill={C.blue} />
      <circle cx="250" cy="158" r="3" fill={C.blue} />
      <circle cx="250" cy="174" r="3" fill={C.blue} />

      {/* Step 3: a person approves (check) */}
      <rect x="382" y="112" width="100" height="96" rx="14" fill={C.bg} stroke={C.line} strokeWidth="2" />
      <circle cx="432" cy="160" r="24" fill="none" stroke={C.green} strokeWidth="3" />
      <path d="M420 160 L429 169 L445 151" fill="none" stroke={C.green} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Small result rows */}
      <rect x="78" y="232" width="250" height="12" rx="6" fill={C.line} />
      <rect x="78" y="256" width="180" height="12" rx="6" fill={C.line} />
      <rect x="382" y="232" width="100" height="36" rx="10" fill={C.blueLight} />
      <rect x="398" y="246" width="68" height="8" rx="4" fill={C.white} />

      {/* Laptop base */}
      <path d="M8 330 H552 L536 352 H24 Z" fill={C.navy} />
      <rect x="236" y="330" width="88" height="8" rx="4" fill={C.muted} />

      {/* Brand line: dots joined by a line, the last dot is orange */}
      <path d="M128 382 H432" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <circle cx="128" cy="382" r="9" fill={C.blue} />
      <circle cx="280" cy="382" r="9" fill={C.blue} />
      <circle className="hero-dot" cx="432" cy="382" r="11" fill={C.orange} />
    </svg>
  );
}
