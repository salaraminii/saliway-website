// Shared parts for the small flat pictures on the service cards and the step cards
// (client mock-ups, 2026-12-12). Brand guide 7.1 and 7.3: flat, brand colors only,
// no gradients, no glow, one small orange spot per picture. All pictures are decorative.
export const C = {
  navy: 'var(--color-primary)',
  ink: 'var(--color-ink)',
  blue: 'var(--color-secondary)',
  blueLight: 'var(--color-secondary-light)',
  orange: 'var(--color-accent)',
  line: 'var(--color-line)',
  lineDark: 'var(--color-on-dark-muted)',
  muted: 'var(--color-muted)',
  white: 'var(--color-white)',
  green: 'var(--color-success)',
};

export const FONT = 'var(--font-inter), sans-serif';

/** Outline used for every object: dark slate, 2 px, round corners. */
export const OUTLINE = { stroke: C.ink, strokeWidth: 2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** A small four-point star. */
export function Sparkle({ x, y, size = 8, color = C.blue }: { x: number; y: number; size?: number; color?: string }) {
  const s = size;
  const a = s * 0.18;
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 ${-s} Q${a} ${-a} ${s} 0 Q${a} ${a} 0 ${s} Q${-a} ${a} ${-s} 0 Q${-a} ${-a} 0 ${-s} Z`}
      fill={color}
    />
  );
}

/** A green circle with a white check: a finished task. */
export function CheckBadge({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={C.green} />
      <path
        d={`M${-r * 0.42} ${r * 0.02} L${-r * 0.1} ${r * 0.34} L${r * 0.46} ${-r * 0.3}`}
        fill="none"
        stroke={C.white}
        strokeWidth={Math.max(2, r * 0.26)}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/** A gear with eight teeth. */
export function Gear({ x, y, r, fill = C.blue, hole = C.white }: { x: number; y: number; r: number; fill?: string; hole?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <rect
          key={i}
          x={-r * 0.22}
          y={-r * 1.3}
          width={r * 0.44}
          height={r * 0.6}
          rx={r * 0.1}
          fill={fill}
          transform={`rotate(${i * 45})`}
        />
      ))}
      <circle r={r} fill={fill} />
      <circle r={r * 0.42} fill={hole} />
    </g>
  );
}

/** A small calendar: blue top, a grid of days, optional check. */
export function Calendar({ x, y, w, h, check = false }: { x: number; y: number; w: number; h: number; check?: boolean }) {
  const top = Math.round(h * 0.28);
  return (
    <g>
      <path d={`M${x + 6} ${y} H${x + w - 6} A6 6 0 0 1 ${x + w} ${y + 6} V${y + top} H${x} V${y + 6} A6 6 0 0 1 ${x + 6} ${y} Z`} fill={C.blue} />
      <rect x={x} y={y} width={w} height={h} rx="6" fill="none" {...OUTLINE} />
      {check ? (
        <CheckBadge x={x + w / 2} y={y + top + (h - top) / 2} r={Math.min(9, (h - top) / 2.6)} />
      ) : (
        [0, 1, 2].map((c) =>
          [0, 1].map((r) => (
            <circle
              key={`${c}-${r}`}
              cx={x + (w / 4) * (c + 1)}
              cy={y + top + ((h - top) / 3) * (r + 1)}
              r="2.4"
              fill={C.lineDark}
            />
          )),
        )
      )}
    </g>
  );
}

/** A short arrow head at (x, y) pointing in the direction of the angle (degrees, 0 = right). */
export function ArrowHead({ x, y, angle = 0, color = C.blue, size = 6, width = 3 }: { x: number; y: number; angle?: number; color?: string; size?: number; width?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${angle})`}
      d={`M${-size} ${-size} L0 0 L${-size} ${size}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
