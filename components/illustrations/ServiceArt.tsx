// Pictures for the service cards (client mock-up "Services", 2026-12-12), redrawn flat in brand colors:
// 0 AI opportunity audit: a magnifier over a task list, where some tasks suit AI and one does not.
// 1 AI automation: an email goes into a gear and comes out as a checklist, saved time and a calendar.
// 2 Training and handover: two people at a board with a simple flow, an idea and a talk.
// 3 Website design (added 2026-12-14): a browser window and a phone with the same page, and an AI chat bubble.
// 4 AI chatbot (added 2026-12-22): a chat window answered by AI, and a person who takes over when the AI does not know.
import { ArrowHead, C, Calendar, CheckBadge, FONT, Gear, OUTLINE, Sparkle } from './shared';

function Audit() {
  return (
    <>
      <circle cx="160" cy="92" r="72" fill={C.white} opacity="0.7" />

      {/* AI chip, linked to the list */}
      <rect x="30" y="98" width="44" height="30" rx="9" fill={C.navy} />
      <text x="52" y="119" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.white} fontFamily={FONT}>
        AI
      </text>
      <path d="M74 113 H96" stroke={C.blue} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />

      {/* Task list on a clipboard */}
      <rect x="96" y="32" width="112" height="128" rx="12" fill={C.white} {...OUTLINE} />
      <rect x="133" y="24" width="38" height="16" rx="6" fill={C.blue} {...OUTLINE} />
      <CheckBadge x={120} y={68} />
      <rect x="136" y="64" width="54" height="8" rx="4" fill={C.lineDark} />
      <CheckBadge x={120} y={98} />
      <rect x="136" y="94" width="44" height="8" rx="4" fill={C.lineDark} />
      <circle cx="120" cy="128" r="9" fill={C.white} stroke={C.muted} strokeWidth="2" />
      <path d="M115.5 128 H124.5" stroke={C.muted} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="136" y="124" width="36" height="8" rx="4" fill={C.line} />

      {/* Magnifier */}
      <line x1="236" y1="126" x2="262" y2="152" stroke={C.ink} strokeWidth="11" strokeLinecap="round" />
      <line x1="252" y1="142" x2="262" y2="152" stroke={C.orange} strokeWidth="11" strokeLinecap="round" />
      <circle cx="214" cy="104" r="30" fill={C.white} />
      <circle cx="214" cy="104" r="30" fill={C.blueLight} opacity="0.35" />
      <circle cx="214" cy="104" r="30" fill="none" stroke={C.blue} strokeWidth="7" />
      <Sparkle x={214} y={104} size={12} color={C.blue} />

      <Sparkle x={58} y={58} size={9} color={C.blue} />
      <Sparkle x={262} y={46} size={7} color={C.blue} />
      <Sparkle x={76} y={154} size={5} color={C.blue} />
    </>
  );
}

function Automation() {
  return (
    <>
      <circle cx="158" cy="92" r="62" fill={C.white} opacity="0.7" />

      {/* Email in */}
      <rect x="30" y="70" width="62" height="44" rx="8" fill={C.white} {...OUTLINE} />
      <path d="M38 79 L61 96 L84 79" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 92 H124" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <ArrowHead x={126} y={92} />

      {/* The work happens here */}
      <Gear x={158} y={92} r={22} />
      <Gear x={180} y={62} r={9} fill={C.blueLight} />

      {/* Out: finished work */}
      <path d="M186 84 C 204 84, 204 52, 222 52" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <ArrowHead x={224} y={52} />
      <path d="M188 92 H222" fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <ArrowHead x={224} y={92} />
      <path d="M186 100 C 204 100, 204 134, 222 134" fill="none" stroke={C.green} strokeWidth="3" strokeLinecap="round" />
      <ArrowHead x={224} y={134} color={C.green} />

      {/* Checklist */}
      <rect x="232" y="30" width="66" height="44" rx="8" fill={C.white} {...OUTLINE} />
      <CheckBadge x={246} y={44} r={6.5} />
      <rect x="257" y="41" width="30" height="6" rx="3" fill={C.lineDark} />
      <CheckBadge x={246} y={61} r={6.5} />
      <rect x="257" y="58" width="22" height="6" rx="3" fill={C.lineDark} />

      {/* Saved time */}
      <rect x="255" y="72" width="10" height="7" rx="2" fill={C.orange} />
      <circle cx="260" cy="96" r="17" fill={C.white} {...OUTLINE} />
      <path d="M260 96 V86" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M260 96 L267 100" stroke={C.blue} strokeWidth="2.5" strokeLinecap="round" />

      {/* Calendar */}
      <Calendar x={236} y={120} w={46} h={38} check />

      <Sparkle x={110} y={50} size={8} color={C.blue} />
      <Sparkle x={52} y={140} size={6} color={C.blue} />
      <Sparkle x={300} y={142} size={5} color={C.blue} />
    </>
  );
}

function Person({ x, head, body }: { x: number; head: string; body: string }) {
  return (
    <g>
      <path d={`M${x - 26} 166 C${x - 26} 136 ${x - 13} 124 ${x} 124 C${x + 13} 124 ${x + 26} 136 ${x + 26} 166 Z`} fill={body} />
      <circle cx={x} cy="104" r="15" fill={head} />
    </g>
  );
}

function Training() {
  return (
    <>
      <circle cx="160" cy="88" r="70" fill={C.white} opacity="0.7" />

      {/* Board with a simple flow: step, choice, done */}
      <path d="M132 118 L122 156 M188 118 L198 156" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="92" y="26" width="136" height="92" rx="10" fill={C.white} {...OUTLINE} />
      <rect x="104" y="46" width="34" height="22" rx="5" fill={C.blueLight} />
      <path d="M138 57 H148" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
      <path d="M162 43 L176 57 L162 71 L148 57 Z" fill={C.blue} />
      <path d="M176 57 H186" stroke={C.ink} strokeWidth="2" strokeLinecap="round" />
      <rect x="186" y="46" width="30" height="22" rx="5" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <CheckBadge x={201} y={57} r={7} />
      <rect x="104" y="84" width="70" height="7" rx="3.5" fill={C.line} />
      <rect x="104" y="98" width="46" height="7" rx="3.5" fill={C.line} />

      {/* Two people */}
      <Person x={56} head={C.navy} body={C.blue} />
      <Person x={266} head={C.navy} body={C.blueLight} />

      {/* An idea and a talk */}
      <rect x="28" y="30" width="46" height="38" rx="11" fill={C.white} {...OUTLINE} />
      <path d="M40 68 L36 79 L50 68" fill={C.white} {...OUTLINE} />
      <rect x="39" y="67" width="12" height="3" fill={C.white} />
      <circle cx="51" cy="45" r="8" fill={C.orange} />
      <rect x="47" y="53" width="8" height="5" rx="1.5" fill={C.ink} />

      <rect x="244" y="34" width="50" height="34" rx="11" fill={C.white} {...OUTLINE} />
      <path d="M278 68 L284 78 L270 68" fill={C.white} {...OUTLINE} />
      <rect x="269" y="67" width="12" height="3" fill={C.white} />
      <rect x="254" y="45" width="30" height="5" rx="2.5" fill={C.lineDark} />
      <rect x="254" y="54" width="20" height="5" rx="2.5" fill={C.lineDark} />

      <Sparkle x={240} y={110} size={7} color={C.blue} />
      <Sparkle x={86} y={18} size={6} color={C.blue} />
    </>
  );
}

function Website() {
  return (
    <>
      <circle cx="150" cy="90" r="72" fill={C.white} opacity="0.7" />

      {/* Browser window with a simple page: title, text, button, picture and three cards */}
      <rect x="40" y="26" width="180" height="128" rx="10" fill={C.white} {...OUTLINE} />
      <path d="M40 46 H220" stroke={C.ink} strokeWidth="2" />
      <circle cx="54" cy="36" r="3.5" fill={C.orange} />
      <circle cx="66" cy="36" r="3.5" fill={C.lineDark} />
      <circle cx="78" cy="36" r="3.5" fill={C.lineDark} />
      <rect x="92" y="31" width="112" height="10" rx="5" fill={C.line} />
      <rect x="54" y="58" width="84" height="9" rx="4.5" fill={C.navy} />
      <rect x="54" y="73" width="66" height="6" rx="3" fill={C.lineDark} />
      <rect x="54" y="84" width="74" height="6" rx="3" fill={C.lineDark} />
      <rect x="54" y="98" width="44" height="14" rx="7" fill={C.blue} />
      <rect x="150" y="56" width="56" height="56" rx="8" fill={C.blueLight} />
      <Sparkle x={178} y={84} size={12} color={C.blue} />
      <rect x="54" y="122" width="44" height="20" rx="5" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <rect x="108" y="122" width="44" height="20" rx="5" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <rect x="162" y="122" width="44" height="20" rx="5" fill={C.white} stroke={C.lineDark} strokeWidth="2" />

      {/* The same page on a phone */}
      <rect x="232" y="54" width="50" height="98" rx="10" fill={C.white} {...OUTLINE} />
      <rect x="249" y="60" width="16" height="4" rx="2" fill={C.ink} />
      <rect x="240" y="72" width="34" height="7" rx="3.5" fill={C.navy} />
      <rect x="240" y="84" width="26" height="5" rx="2.5" fill={C.lineDark} />
      <rect x="240" y="95" width="34" height="20" rx="4" fill={C.blueLight} />
      <rect x="240" y="121" width="24" height="9" rx="4.5" fill={C.blue} />

      {/* AI assistant on the website */}
      <path d="M272 150 L266 160 L280 152 Z" fill={C.navy} />
      <circle cx="284" cy="138" r="17" fill={C.navy} />
      <text x="284" y="143" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.white} fontFamily={FONT}>
        AI
      </text>

      <Sparkle x={24} y={56} size={8} color={C.blue} />
      <Sparkle x={300} y={40} size={6} color={C.blue} />
      <Sparkle x={26} y={146} size={5} color={C.blue} />
    </>
  );
}

function Chatbot() {
  return (
    <>
      <circle cx="160" cy="90" r="72" fill={C.white} opacity="0.7" />

      {/* Chat window: a customer question, an AI answer, and a second question */}
      <rect x="56" y="22" width="150" height="136" rx="14" fill={C.white} {...OUTLINE} />
      <path d="M56 46 H206" stroke={C.ink} strokeWidth="2" />
      <circle cx="74" cy="34" r="6" fill={C.navy} />
      <rect x="86" y="30" width="60" height="8" rx="4" fill={C.line} />
      <rect x="112" y="58" width="80" height="18" rx="9" fill={C.blue} />
      <rect x="70" y="84" width="96" height="30" rx="10" fill={C.white} stroke={C.lineDark} strokeWidth="2" />
      <rect x="80" y="93" width="64" height="5" rx="2.5" fill={C.lineDark} />
      <rect x="80" y="103" width="46" height="5" rx="2.5" fill={C.lineDark} />
      <rect x="124" y="122" width="68" height="18" rx="9" fill={C.blue} />

      {/* The AI that answers */}
      <path d="M38 118 L30 130 L48 120 Z" fill={C.navy} />
      <circle cx="44" cy="104" r="20" fill={C.navy} />
      <text x="44" y="110" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.white} fontFamily={FONT}>
        AI
      </text>

      {/* A person takes over when the AI does not know */}
      <path d="M210 118 H236" stroke={C.blue} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />
      <ArrowHead x={240} y={118} />
      <circle cx="262" cy="98" r="11" fill={C.orange} {...OUTLINE} />
      <path d="M244 136 C244 120 280 120 280 136 Z" fill={C.blueLight} {...OUTLINE} />

      <Sparkle x={228} y={46} size={9} color={C.blue} />
      <Sparkle x={290} y={70} size={6} color={C.blue} />
      <Sparkle x={28} y={52} size={5} color={C.blue} />
    </>
  );
}

const ART = [Audit, Automation, Training, Website, Chatbot];

export default function ServiceArt({ index, className = '' }: { index: number; className?: string }) {
  const Art = ART[index] ?? Audit;
  return (
    <svg viewBox="0 0 320 180" className={className} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
