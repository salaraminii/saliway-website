// Pictures for the three step cards (client mock-up "How it works", 2026-12-12), redrawn flat in brand colors:
// 0 Talk: a calendar with the booked day, a clock, a short chat and a cup of coffee.
// 1 Find the right task: the one piece that fits, with safety, tools and a closer look around it.
// 2 Build and hand over: a checked list in a browser window, the start, the key you get and the date.
import { ArrowHead, C, Calendar, CheckBadge, Gear, OUTLINE, Sparkle } from './shared';

function Talk() {
  return (
    <>
      <circle cx="140" cy="84" r="66" fill={C.blueLight} opacity="0.22" />

      {/* Calendar with the booked day in orange */}
      <rect x="52" y="34" width="96" height="88" rx="10" fill={C.white} />
      <path d="M62 34 H138 A10 10 0 0 1 148 44 V58 H52 V44 A10 10 0 0 1 62 34 Z" fill={C.blue} />
      <rect x="52" y="34" width="96" height="88" rx="10" fill="none" {...OUTLINE} />
      <rect x="70" y="26" width="7" height="16" rx="3.5" fill={C.ink} />
      <rect x="123" y="26" width="7" height="16" rx="3.5" fill={C.ink} />
      {[0, 1, 2, 3].map((c) =>
        [0, 1, 2].map((r) => (
          <rect
            key={`${c}-${r}`}
            x={62 + c * 20}
            y={68 + r * 17}
            width="14"
            height="10"
            rx="3"
            fill={c === 2 && r === 1 ? C.orange : C.line}
          />
        )),
      )}

      {/* Clock */}
      <circle cx="148" cy="118" r="20" fill={C.white} {...OUTLINE} />
      <path d="M148 118 V106" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M148 118 L157 123" stroke={C.blue} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="148" cy="118" r="2.5" fill={C.ink} />

      {/* Chat */}
      <rect x="170" y="26" width="74" height="40" rx="12" fill={C.white} {...OUTLINE} />
      <path d="M184 66 L180 78 L196 66" fill={C.white} {...OUTLINE} />
      <rect x="183" y="65" width="14" height="3" fill={C.white} />
      <rect x="182" y="38" width="46" height="6" rx="3" fill={C.lineDark} />
      <rect x="182" y="50" width="30" height="6" rx="3" fill={C.line} />
      <CheckBadge x={242} y={28} r={9} />

      <rect x="196" y="74" width="60" height="32" rx="12" fill={C.blue} />
      <path d="M238 104 L246 116 L228 104 Z" fill={C.blue} />
      <rect x="208" y="85" width="36" height="5" rx="2.5" fill={C.white} />
      <rect x="208" y="94" width="22" height="5" rx="2.5" fill={C.white} opacity="0.75" />

      {/* Coffee */}
      <path d="M186 112 C 182 116, 190 118, 186 122 M196 112 C 192 116, 200 118, 196 122" fill="none" stroke={C.lineDark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M176 126 H206 V138 A12 12 0 0 1 194 150 H188 A12 12 0 0 1 176 138 Z" fill={C.white} {...OUTLINE} />
      <path d="M206 130 H210 A5 5 0 0 1 210 140 H205" fill="none" {...OUTLINE} />
      <path d="M170 154 H212" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />

      <Sparkle x={36} y={44} size={8} color={C.blue} />
      <Sparkle x={262} y={62} size={6} color={C.blue} />
    </>
  );
}

function Piece({ x, y, fill }: { x: number; y: number; fill: string }) {
  return <rect x={x} y={y} width="36" height="36" rx="5" fill={fill} stroke={C.white} strokeWidth="2.5" />;
}

function FindTask() {
  return (
    <>
      <circle cx="140" cy="82" r="62" fill={C.blueLight} opacity="0.22" />

      {/* Puzzle: three pieces in place, the slot, and the one piece that fits (orange) */}
      <rect x="141" y="83" width="34" height="34" rx="5" fill={C.white} stroke={C.muted} strokeWidth="2" strokeDasharray="4 4" />
      <Piece x={104} y={46} fill={C.navy} />
      <Piece x={140} y={46} fill={C.blueLight} />
      <Piece x={104} y={82} fill={C.blue} />
      <circle cx="140" cy="64" r="7" fill={C.navy} stroke={C.white} strokeWidth="2.5" />
      <rect x="132" y="57" width="6" height="14" fill={C.navy} />
      <circle cx="122" cy="82" r="7" fill={C.blue} stroke={C.white} strokeWidth="2.5" />
      <rect x="115" y="84" width="14" height="6" fill={C.blue} />
      <g transform="translate(176 108) rotate(14)">
        <rect x="-18" y="-18" width="36" height="36" rx="5" fill={C.orange} stroke={C.white} strokeWidth="2.5" />
        <circle cx="-18" cy="0" r="7" fill={C.orange} stroke={C.white} strokeWidth="2.5" />
        <rect x="-16" y="-7" width="6" height="14" fill={C.orange} />
      </g>

      {/* Safety */}
      <path d="M52 26 L72 34 V50 C72 62 62 70 52 74 C42 70 32 62 32 50 V34 Z" fill={C.white} {...OUTLINE} />
      <path d="M43 50 L50 57 L62 43" fill="none" stroke={C.green} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M78 54 L94 62" stroke={C.muted} strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
      <ArrowHead x={96} y={63} angle={27} color={C.muted} size={5} width={2} />

      {/* Tools */}
      <Gear x={56} y={118} r={14} />
      <path d="M78 114 L94 106" stroke={C.muted} strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
      <ArrowHead x={96} y={105} angle={-27} color={C.muted} size={5} width={2} />

      {/* A closer look */}
      <line x1="236" y1="72" x2="250" y2="86" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <circle cx="224" cy="60" r="17" fill={C.white} />
      <circle cx="224" cy="60" r="17" fill={C.blueLight} opacity="0.35" />
      <circle cx="224" cy="60" r="17" fill="none" stroke={C.blue} strokeWidth="5" />
      <path d="M202 64 L188 68" stroke={C.muted} strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
      <ArrowHead x={186} y={68.5} angle={164} color={C.muted} size={5} width={2} />

      <rect x="208" y="112" width="52" height="30" rx="7" fill={C.white} {...OUTLINE} />
      <CheckBadge x={221} y={127} r={7} />
      <rect x="232" y="124" width="20" height="6" rx="3" fill={C.lineDark} />

      <Sparkle x={250} y={30} size={7} color={C.blue} />
      <Sparkle x={26} y={88} size={6} color={C.blue} />
      <Sparkle x={150} y={20} size={5} color={C.blue} />
    </>
  );
}

function BuildHandOver() {
  return (
    <>
      <circle cx="140" cy="84" r="64" fill={C.blueLight} opacity="0.22" />

      {/* Browser window with a checked list */}
      <rect x="30" y="34" width="104" height="84" rx="10" fill={C.white} {...OUTLINE} />
      <path d="M30 50 H134" stroke={C.ink} strokeWidth="2" />
      <circle cx="41" cy="42" r="2.6" fill={C.lineDark} />
      <circle cx="50" cy="42" r="2.6" fill={C.lineDark} />
      <circle cx="59" cy="42" r="2.6" fill={C.lineDark} />
      <CheckBadge x={48} y={66} r={7} />
      <rect x="61" y="63" width="56" height="7" rx="3.5" fill={C.lineDark} />
      <CheckBadge x={48} y={84} r={7} />
      <rect x="61" y="81" width="44" height="7" rx="3.5" fill={C.lineDark} />
      <CheckBadge x={48} y={102} r={7} />
      <rect x="61" y="99" width="50" height="7" rx="3.5" fill={C.line} />

      {/* Start */}
      <circle cx="150" cy="128" r="8" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <circle cx="163" cy="132" r="6" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <circle cx="139" cy="133" r="5" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <g transform="translate(184 80) rotate(35)">
        <path d="M-7 24 C -7 33, -2 40, 0 46 C 2 40, 7 33, 7 24 Z" fill={C.orange} />
        <path d="M-14 4 L-26 22 L-14 19 Z" fill={C.blue} {...OUTLINE} />
        <path d="M14 4 L26 22 L14 19 Z" fill={C.blue} {...OUTLINE} />
        <rect x="-8" y="17" width="16" height="7" rx="2" fill={C.ink} />
        <path d="M0 -40 C 14 -26 16 -6 14 18 H-14 C -16 -6 -14 -26 0 -40 Z" fill={C.white} {...OUTLINE} />
        <circle cx="0" cy="-12" r="7" fill={C.blue} {...OUTLINE} />
      </g>

      {/* The key: everything is handed over to you */}
      <circle cx="238" cy="44" r="20" fill={C.white} {...OUTLINE} />
      <circle cx="231" cy="44" r="6" fill="none" stroke={C.blue} strokeWidth="3" />
      <path d="M237 44 H250 M245 44 V50 M249 44 V49" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <Calendar x={214} y={98} w={44} h={38} check />

      <Sparkle x={206} y={18} size={6} color={C.blue} />
      <Sparkle x={22} y={130} size={6} color={C.blue} />
      <Sparkle x={262} y={80} size={5} color={C.blue} />
    </>
  );
}

const ART = [Talk, FindTask, BuildHandOver];

export default function StepArt({ index, className = '' }: { index: number; className?: string }) {
  const Art = ART[index] ?? Talk;
  return (
    <svg viewBox="0 0 280 160" className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
