/**
 * Berth's marks, drawn in code: the "B" monogram for the company and the
 * compass rose for Fortuna, its agent. Both work on the site and in the film.
 */
import React from 'react';

/** Brand colours, from the Berth visual references. */
export const BRAND = {
  cream: '#f7f4ec',
  sand: '#efeae0',
  forest: '#1f3b2d',
  forestDeep: '#14261c',
  sage: '#6b8a74',
  gold: '#c39a55',
  goldDeep: '#8f6d33',
  goldLight: '#d4ae68',
} as const;

// ---------------------------------------------------------------------------
// Compass rose

type Pt = [number, number];
const polar = (deg: number, r: number): Pt => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
const pts = (list: Pt[]) => list.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');

/** One point of the rose, split along its axis into two halves. */
function point(deg: number, tip: number, waist = 10): [string, string] {
  const o: Pt = [0, 0];
  const t = polar(deg, tip);
  return [pts([o, t, polar(deg - 22.5, waist)]), pts([o, t, polar(deg + 22.5, waist)])];
}

const CARDINALS = [0, 90, 180, 270].map((d) => point(d, 46));
const NEEDLE = [45, 225].map((d) => point(d, 40));
const MINOR = [135, 315].map((d) => point(d, 29));

const ROSE_TONES = {
  light: { ring: BRAND.forest, dark: BRAND.forest, mid: BRAND.sage, gold: BRAND.gold, goldDark: BRAND.goldDeep, centre: BRAND.cream },
  dark: { ring: '#e9e1cc', dark: '#f2ead8', mid: '#9fb4a3', gold: BRAND.goldLight, goldDark: '#a8833f', centre: BRAND.forest },
};

export const CompassMark: React.FC<{ size: number; tone?: 'light' | 'dark'; title?: string; style?: React.CSSProperties }> = ({
  size,
  tone = 'light',
  title,
  style,
}) => {
  const c = ROSE_TONES[tone];
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} style={style}>
      {title && <title>{title}</title>}
      <circle r={33} fill="none" stroke={c.ring} strokeWidth={3.2} />
      <circle r={28.5} fill="none" stroke={c.gold} strokeWidth={1} opacity={0.8} />
      {MINOR.map(([a, b], i) => (
        <g key={`m${i}`}>
          <polygon points={a} fill={c.mid} />
          <polygon points={b} fill={c.dark} />
        </g>
      ))}
      {NEEDLE.map(([a, b], i) => (
        <g key={`n${i}`}>
          <polygon points={a} fill={c.gold} />
          <polygon points={b} fill={c.goldDark} />
        </g>
      ))}
      {CARDINALS.map(([a, b], i) => (
        <g key={`c${i}`}>
          <polygon points={a} fill={c.dark} />
          <polygon points={b} fill={c.mid} />
        </g>
      ))}
      <circle r={4} fill={c.centre} stroke={c.ring} strokeWidth={1.5} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Berth monogram and wordmark

/** A "B" from a double stem and two open bowls; takes the text colour. */
export const BerthMark: React.FC<{ height: number; style?: React.CSSProperties }> = ({ height, style }) => (
  <svg height={height} width={(height * 22) / 28} viewBox="0 0 22 28" aria-hidden style={style}>
    <g fill="none" stroke="currentColor" strokeWidth={1.9}>
      <path d="M2.5 2V26M7.5 2V26" />
      <path d="M7.5 2.95H13a5.55 5.55 0 0 1 0 11.1H7.5" />
      <path d="M7.5 14.05H14a5.98 5.98 0 0 1 0 11.95H7.5" />
    </g>
  </svg>
);

/** The monogram with BERTH set in wide capitals, sized by cap height. */
export const BerthWordmark: React.FC<{ height: number; style?: React.CSSProperties }> = ({ height, style }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: height * 0.42, lineHeight: 1, ...style }}>
    <BerthMark height={height} />
    <span style={{ fontSize: height * 0.82, fontWeight: 600, letterSpacing: '0.2em', marginRight: '-0.2em' }}>BERTH</span>
  </span>
);

/** Fortuna's lockup: the rose, the name in serif and "BY BERTH" underneath. */
export const FortunaLockup: React.FC<{ size: number; tone?: 'light' | 'dark'; stacked?: boolean }> = ({ size, tone = 'light', stacked }) => {
  const ink = tone === 'dark' ? '#f7f2e6' : BRAND.forest;
  const sub = tone === 'dark' ? '#c9c2ad' : '#5d6158';
  return (
    <span
      style={{
        display: 'inline-flex',
        flexDirection: stacked ? 'column' : 'row',
        alignItems: 'center',
        gap: stacked ? size * 0.18 : size * 0.22,
        color: ink,
      }}
    >
      <CompassMark size={stacked ? size * 1.15 : size} tone={tone} />
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: stacked ? 'center' : 'flex-start' }}>
        <span style={{ fontFamily: 'Newsreader, Georgia, serif', fontSize: size * 0.62, fontWeight: 500, lineHeight: 1, letterSpacing: -0.5 }}>Fortuna</span>
        <span style={{ fontSize: size * 0.16, fontWeight: 600, letterSpacing: '0.22em', color: sub, marginTop: size * 0.08 }}>BY BERTH</span>
      </span>
    </span>
  );
};
