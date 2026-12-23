// Picture for Job matching (client request 2026-12-23), same style as ServiceArt.tsx:
// a CV goes to the AI, which finds three job ads: two fit and one does not.
import { ArrowHead, C, CheckBadge, FONT, OUTLINE, Sparkle } from './shared';

function Ad({ y, fits }: { y: number; fits: boolean }) {
  return (
    <>
      <rect x="196" y={y} width="104" height="42" rx="9" fill={C.white} {...OUTLINE} />
      <rect x="206" y={y + 11} width={fits ? 52 : 44} height="7" rx="3.5" fill={fits ? C.blue : C.lineDark} />
      <rect x="206" y={y + 25} width="38" height="6" rx="3" fill={C.line} />
      {fits ? (
        <CheckBadge x={280} y={y + 21} r={10} />
      ) : (
        <>
          <circle cx="280" cy={y + 21} r="9" fill={C.white} stroke={C.muted} strokeWidth="2" />
          <path d={`M275.5 ${y + 21} H284.5`} stroke={C.muted} strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
    </>
  );
}

export default function JobsArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 180" className={className} aria-hidden="true" focusable="false">
      <circle cx="152" cy="90" r="74" fill={C.white} opacity="0.7" />

      {/* The CV */}
      <rect x="22" y="38" width="80" height="104" rx="10" fill={C.white} {...OUTLINE} />
      <circle cx="44" cy="61" r="8" fill={C.orange} {...OUTLINE} />
      <path d="M31 82 C31 70 57 70 57 82 Z" fill={C.blueLight} {...OUTLINE} />
      <rect x="66" y="56" width="26" height="6" rx="3" fill={C.blue} />
      <rect x="66" y="68" width="20" height="6" rx="3" fill={C.lineDark} />
      <rect x="33" y="96" width="58" height="6" rx="3" fill={C.lineDark} />
      <rect x="33" y="109" width="46" height="6" rx="3" fill={C.line} />
      <rect x="33" y="122" width="52" height="6" rx="3" fill={C.line} />

      {/* The AI compares */}
      <path d="M106 90 H122" stroke={C.blue} strokeWidth="3" strokeLinecap="round" />
      <ArrowHead x={125} y={90} />
      <circle cx="149" cy="90" r="19" fill={C.navy} />
      <text x="149" y="96" textAnchor="middle" fontSize="15" fontWeight="800" fill={C.white} fontFamily={FONT}>
        AI
      </text>
      <path d="M172 90 H188 M164 76 L186 46 M164 104 L186 134" stroke={C.blue} strokeWidth="2.5" strokeDasharray="4 4" strokeLinecap="round" />

      <Ad y={18} fits />
      <Ad y={69} fits />
      <Ad y={120} fits={false} />

      <Sparkle x={132} y={40} size={9} />
      <Sparkle x={150} y={148} size={6} />
      <Sparkle x={14} y={26} size={6} />
    </svg>
  );
}
