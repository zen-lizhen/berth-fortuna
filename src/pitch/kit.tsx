/**
 * Small building blocks for the pitch video's scenes: easing, a face-camera
 * slot that every scene leaves free, and the deck's cards and type at video
 * size (1920×1080).
 */
import React from 'react';
import { DECK } from './deck';

export const VIDEO = { width: 1920, height: 1080, margin: 90 } as const;

/** The presenter's camera, bottom right. Scenes keep this corner clear. */
export const FACE = { x: 1488, y: 648, w: 384, h: 384, radius: 40 } as const;

/** Captions sit bottom left, clear of the camera. */
export const CAPTION = { x: 90, bottom: 1032, maxWidth: 1340 } as const;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const easeInOut = (x: number) => {
  const c = clamp01(x);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
};

/** 0 before `start`, 1 after `start + dur`, eased in between. */
export const ramp = (t: number, start: number, dur = 0.6) => easeOut((t - start) / dur);

/** Shown from `start` until `end`, fading at both ends. */
export const held = (t: number, start: number, end: number, fade = 0.5) => Math.min(ramp(t, start, fade), 1 - ramp(t, end - fade, fade));

export const fadeUp = (p: number, dist = 28): React.CSSProperties => ({ opacity: p, transform: `translateY(${(1 - p) * dist}px)` });

export const T = {
  kicker: { fontFamily: DECK.sans, fontWeight: 700, fontSize: 22, letterSpacing: '0.16em', textTransform: 'uppercase', color: DECK.gold } as React.CSSProperties,
  headline: { fontFamily: DECK.serif, fontWeight: 600, fontSize: 64, lineHeight: 1.15, color: DECK.ink } as React.CSSProperties,
  cardTitle: { fontFamily: DECK.serif, fontWeight: 600, fontSize: 36, lineHeight: 1.2, color: DECK.ink } as React.CSSProperties,
  body: { fontFamily: DECK.sans, fontSize: 27, lineHeight: 1.4, color: DECK.body } as React.CSSProperties,
  small: { fontFamily: DECK.sans, fontSize: 22, lineHeight: 1.35, color: DECK.body } as React.CSSProperties,
  stat: { fontFamily: DECK.serif, fontWeight: 600, fontSize: 72, lineHeight: 1, color: DECK.ink } as React.CSSProperties,
};

export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  h,
  style,
  children,
}) => <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>;

export const VCard: React.FC<{ x: number; y: number; w: number; h: number; p?: number; style?: React.CSSProperties; children?: React.ReactNode; glow?: number }> = ({
  x,
  y,
  w,
  h,
  p = 1,
  style,
  children,
  glow = 0,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: 'border-box',
      background: DECK.card,
      border: `2px solid ${glow > 0 ? DECK.gold : DECK.border}`,
      boxShadow: glow > 0 ? `0 0 0 ${6 * glow}px rgba(185,138,40,${0.22 * glow})` : undefined,
      borderRadius: 28,
      padding: '26px 30px',
      ...fadeUp(p),
      ...style,
    }}
  >
    {children}
  </div>
);

/** The section label and headline every narration scene opens with. */
export const SceneHead: React.FC<{ kicker: string; title: string; p: number }> = ({ kicker, title, p }) => (
  <>
    <Abs x={VIDEO.margin} y={64} style={{ ...T.kicker, ...fadeUp(p, 12) }}>
      {kicker}
    </Abs>
    <Abs x={VIDEO.margin} y={100} style={{ ...T.headline, whiteSpace: 'nowrap', ...fadeUp(p, 18) }}>
      {title}
    </Abs>
  </>
);

export const Chip: React.FC<{ p: number; children: React.ReactNode; tone?: 'plain' | 'ok' | 'gold'; style?: React.CSSProperties }> = ({ p, children, tone = 'plain', style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 22px',
      borderRadius: 999,
      background: tone === 'gold' ? '#f4e7c6' : DECK.card,
      border: `2px solid ${tone === 'gold' ? DECK.gold : DECK.border}`,
      fontFamily: DECK.sans,
      fontSize: 27,
      fontWeight: 500,
      color: DECK.ink,
      ...fadeUp(p, 16),
      ...style,
    }}
  >
    {children}
  </div>
);

/** A round badge holding an icon. */
export const IconDot: React.FC<{ size?: number; bg?: string; children: React.ReactNode }> = ({ size = 56, bg = DECK.ink, children }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);
