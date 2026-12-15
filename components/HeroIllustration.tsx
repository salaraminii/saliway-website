// Hero picture, drawn like the client's mock-up of 2026-12-14 ("exactly like this, keep only the logo"):
// three kinds of work flow into Saliway and come out as three results.
// Brand guide 7.6: this picture alone may use soft glow, gradients and violet; its extra colors are listed
// there and checked by `npm run check:content`. The labels are texts (drafts flow). The Saliway logo in the
// centre is the real logo file, not redrawn (brand guide 3.3).
// Decorative: the hero text already says what it shows, so screen readers skip it.
import Image from 'next/image';
import { CalendarDays, Check, FileText, MessageSquareMore, Zap, type LucideIcon } from 'lucide-react';

const C = {
  white: '#FFFFFF',
  blueLight: '#93C5FD',
  lineDark: '#CBD5E1',
  violet: '#8B5CF6',
  violetLight: '#C4B5FD',
  indigoLight: '#A5B4FC',
  blue: '#3B82F6',
  green: '#22C55E',
};

export type HeroFlowLabels = { inputs: string[]; outputs: string[] };

const IN_ICONS: LucideIcon[] = [MessageSquareMore, CalendarDays, FileText];

/** Inputs: a pale blue tile with a blue icon. */
function InIcon({ i, className = '' }: { i: number; className?: string }) {
  const Icon = IN_ICONS[i] ?? FileText;
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-[28%] bg-secondary/10 text-secondary ${className}`}>
      <Icon className="h-[62%] w-[62%]" strokeWidth={2.2} />
    </span>
  );
}

/** Results: a green check, an orange lightning bolt and a blue bar chart, as in the mock-up. */
function OutIcon({ i, className = '' }: { i: number; className?: string }) {
  if (i === 0) {
    return (
      <span className={`flex shrink-0 items-center justify-center ${className}`}>
        <span className="flex h-[84%] w-[84%] items-center justify-center rounded-full text-white" style={{ background: C.green }}>
          <Check className="h-[62%] w-[62%]" strokeWidth={3} />
        </span>
      </span>
    );
  }
  if (i === 1) {
    return (
      <span className={`flex shrink-0 items-center justify-center text-accent ${className}`}>
        <Zap className="h-[82%] w-[82%]" strokeWidth={2} fill="currentColor" />
      </span>
    );
  }
  // Three rising bars, as in the mock-up
  return (
    <span className={`flex shrink-0 items-center justify-center text-secondary ${className}`}>
      <svg viewBox="0 0 24 24" className="h-[82%] w-[82%]" focusable="false">
        <rect x="3" y="13" width="5" height="9" rx="1.6" fill="currentColor" opacity="0.75" />
        <rect x="9.5" y="8" width="5" height="14" rx="1.6" fill="currentColor" />
        <rect x="16" y="3" width="5" height="19" rx="1.6" fill="currentColor" />
      </svg>
    </span>
  );
}

function Logo({ className = '' }: { className?: string }) {
  return (
    <Image src="/brand/saliway-logo-small-color.svg" alt="" width={96} height={32} unoptimized className={`h-auto ${className}`} />
  );
}

/**
 * The blue middle line. It is perfectly straight, and SVG does not paint a gradient that is measured on a line
 * with no height or width, so this one is set in the drawing's own units, from (x1, y1) to (x2, y2).
 */
function MidGradient({ id, x1 = 0, x2 = 0, y1 = 0, y2 = 0 }: { id: string; x1?: number; x2?: number; y1?: number; y2?: number }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} x2={x2} y1={y1} y2={y2}>
      <stop offset="0" stopColor={C.blueLight} />
      <stop offset="1" stopColor={C.blue} />
    </linearGradient>
  );
}

/** Shared SVG definitions: line colors and the soft blue light behind the logo box. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-in`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={C.violetLight} />
        <stop offset="1" stopColor={C.violet} />
      </linearGradient>
      <linearGradient id={`${id}-out`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={C.violet} />
        <stop offset="1" stopColor={C.violetLight} />
      </linearGradient>
      <radialGradient id={`${id}-glow`}>
        <stop offset="0" stopColor={C.blue} stopOpacity="0.38" />
        <stop offset="0.55" stopColor={C.blueLight} stopOpacity="0.2" />
        <stop offset="1" stopColor={C.blueLight} stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

// Desktop layout on a 640 x 331 grid; boxes are placed in percent of it, lines are drawn in the same grid.
// 2026-12-15 (audit V-01): the label boxes were too narrow ("Kundfråga" touched the edge, "Documents" stuck out),
// so they are wider now. Same height, same logo box and same text size as before; only the lines are shorter.
const W = 640;
const H = 331;
const IN = { x: 0, w: 186, h: 64, cy: [51, 150, 249] };
const OUT = { x: 454, w: 186, h: 64, cy: [44, 150, 256] };
const HUB = { x: 253, y: 87, w: 134, h: 126 };
const HUB_CX = HUB.x + HUB.w / 2;
const HUB_CY = HUB.y + HUB.h / 2;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function DesktopFlow({ labels }: { labels: HeroFlowLabels }) {
  return (
    <div className="@container relative hidden aspect-[640/331] w-full lg:block">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" focusable="false">
        <Defs id="hero-d" />
        <defs>
          <MidGradient id="hero-d-mid-in" x1={IN.x + IN.w} x2={HUB.x} />
          <MidGradient id="hero-d-mid-out" x1={HUB.x + HUB.w} x2={OUT.x} />
        </defs>
        <circle cx={HUB_CX} cy={HUB_CY} r="166" fill={C.white} opacity="0.5" />
        <circle cx={HUB_CX} cy={HUB_CY} r="166" fill="none" stroke={C.lineDark} strokeDasharray="3 6" />
        <circle cx={HUB_CX} cy={HUB_CY} r="115" fill="none" stroke={C.lineDark} strokeDasharray="3 6" opacity="0.8" />
        <circle cx={HUB_CX} cy={HUB_CY} r="121" fill="url(#hero-d-glow)" />
        <g fill="none" strokeWidth="3" strokeLinecap="round" opacity="0.85">
          {IN.cy.map((cy, i) => (
            <path
              key={`in-${cy}`}
              d={`M${IN.x + IN.w} ${cy} C ${IN.x + IN.w + 40} ${cy}, ${HUB.x - 34} ${HUB_CY}, ${HUB.x} ${HUB_CY}`}
              stroke={i === 1 ? 'url(#hero-d-mid-in)' : 'url(#hero-d-in)'}
            />
          ))}
          {OUT.cy.map((cy, i) => (
            <path
              key={`out-${cy}`}
              d={`M${HUB.x + HUB.w} ${HUB_CY} C ${HUB.x + HUB.w + 37} ${HUB_CY}, ${OUT.x - 32} ${cy}, ${OUT.x} ${cy}`}
              stroke={i === 1 ? 'url(#hero-d-mid-out)' : 'url(#hero-d-out)'}
            />
          ))}
        </g>
      </svg>

      {labels.inputs.map((label, i) => (
        <div
          key={label}
          className="absolute flex items-center gap-[2.2cqw] rounded-[2.6cqw] bg-white px-[2.2cqw] shadow-lg ring-1 shadow-primary/10 ring-line"
          style={{ left: pct(IN.x, W), top: pct(IN.cy[i] - IN.h / 2, H), width: pct(IN.w, W), height: pct(IN.h, H) }}
        >
          <InIcon i={i} className="h-[7cqw] w-[7cqw]" />
          <span className="text-[2.55cqw] leading-tight font-medium text-primary">{label}</span>
        </div>
      ))}

      <div
        className="absolute flex items-center justify-center rounded-[3.6cqw] bg-white shadow-xl ring-1 shadow-secondary/20 ring-line"
        style={{ left: pct(HUB.x, W), top: pct(HUB.y, H), width: pct(HUB.w, W), height: pct(HUB.h, H) }}
      >
        <Logo className="w-[94%]" />
      </div>

      {labels.outputs.map((label, i) => (
        <div
          key={label}
          className="absolute flex items-center gap-[2.2cqw] rounded-[2.6cqw] bg-white px-[2.4cqw] shadow-lg ring-1 shadow-primary/10 ring-line"
          style={{ left: pct(OUT.x, W), top: pct(OUT.cy[i] - OUT.h / 2, H), width: pct(OUT.w, W), height: pct(OUT.h, H) }}
        >
          <OutIcon i={i} className="h-[6.4cqw] w-[6.4cqw]" />
          <span className="text-[2.55cqw] leading-tight font-medium text-primary">{label}</span>
        </div>
      ))}
    </div>
  );
}

/** Phones and tablets: the same flow from top to bottom. */
function StackedFlow({ labels }: { labels: HeroFlowLabels }) {
  const chip = 'flex flex-col items-center gap-2 rounded-2xl bg-white px-2 py-3 text-center shadow-lg ring-1 shadow-primary/10 ring-line';
  const lines = (down: boolean) => (
    <svg viewBox="0 0 300 44" preserveAspectRatio="none" className="h-11 w-full" focusable="false">
      <g fill="none" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke">
        {[50, 150, 250].map((x) => (
          <path
            key={x}
            d={down ? `M${x} 0 C ${x} 22, 150 22, 150 44` : `M150 0 C 150 22, ${x} 22, ${x} 44`}
            stroke={x === 150 ? 'url(#hero-m-mid)' : down ? 'url(#hero-m-in)' : 'url(#hero-m-out)'}
            // The middle line is straight down: it was never painted before 2026-12-15 (see MidGradient).
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  );
  return (
    <div className="relative mx-auto w-full max-w-md lg:hidden">
      <svg className="absolute h-0 w-0" focusable="false">
        <Defs id="hero-m" />
        <defs>
          <MidGradient id="hero-m-mid" y2={44} />
        </defs>
      </svg>
      <ul className="grid grid-cols-3 gap-3">
        {labels.inputs.map((label, i) => (
          <li key={label} className={chip}>
            <InIcon i={i} className="h-10 w-10" />
            <span className="text-[13px] leading-tight font-medium text-primary hyphens-auto">{label}</span>
          </li>
        ))}
      </ul>
      {lines(true)}
      <div className="relative mx-auto flex h-20 w-44 items-center justify-center">
        <svg viewBox="0 0 200 200" className="absolute -inset-10 h-[calc(100%+80px)] w-[calc(100%+80px)]" focusable="false">
          <circle cx="100" cy="100" r="100" fill="url(#hero-m-glow)" />
        </svg>
        <div className="relative flex h-full w-full items-center justify-center rounded-2xl bg-white shadow-xl ring-1 shadow-secondary/20 ring-line">
          <Logo className="w-[90%]" />
        </div>
      </div>
      {lines(false)}
      <ul className="grid grid-cols-3 gap-3">
        {labels.outputs.map((label, i) => (
          <li key={label} className={chip}>
            <OutIcon i={i} className="h-10 w-10" />
            <span className="text-[13px] leading-tight font-medium text-primary hyphens-auto">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HeroIllustration({ labels, className = '' }: { labels: HeroFlowLabels; className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <DesktopFlow labels={labels} />
      <StackedFlow labels={labels} />
    </div>
  );
}
