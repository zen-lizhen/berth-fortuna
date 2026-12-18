/**
 * The Patels' house before dawn, drawn in a 1920×1920 space so landscape and
 * portrait frames can each show their own window of it (theme.ts houseView).
 */
import React from 'react';
import type { Box } from './theme';

interface HouseProps {
  variant: 'dawn' | 'snow';
  view: Box;
  frame: number;
  /** 0→1: the kitchen light coming on. */
  lit: number;
}

const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 389) % 1920,
  y: 40 + ((i * 211) % 820),
  r: 1.4 + (i % 3) * 0.7,
}));

const FLAKES = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 137) % 1920,
  y: (i * 263) % 1920,
  speed: 1.6 + (i % 5) * 0.45,
  r: 2 + (i % 4),
}));

export const House: React.FC<HouseProps> = ({ variant, view, frame, lit }) => {
  const snow = variant === 'snow';
  const ground = snow ? '#dfe7f1' : '#141c2e';
  const wall = snow ? '#3b4766' : '#2a3149';
  const roof = snow ? '#232b42' : '#1b2033';
  const darkWindow = '#1a2236';
  const kitchenWindow = mix(darkWindow, '#fcd88a', lit);

  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
      aria-hidden
    >
      <defs>
        <linearGradient id="house-sky" x1="0" y1="0" x2="0" y2="1">
          {snow ? (
            <>
              <stop offset="0" stopColor="#0d1836" />
              <stop offset="0.5" stopColor="#2b3a66" />
              <stop offset="0.66" stopColor="#8aa3c8" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#070d22" />
              <stop offset="0.48" stopColor="#1d2350" />
              <stop offset="0.6" stopColor="#8a5a72" />
              <stop offset="0.66" stopColor="#d98f6f" />
            </>
          )}
        </linearGradient>
        <radialGradient id="house-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fcd88a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fcd88a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="1920" height="1920" fill="url(#house-sky)" />
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y + 300} r={s.r} fill="#fff" opacity={0.35 + 0.45 * Math.abs(Math.sin(frame / 25 + i))} />
      ))}

      {/* Neighbours and trees */}
      <path d="M1150 1250 L1150 1010 L1330 880 L1510 1010 L1510 1250 Z" fill={snow ? '#2f3a57' : '#1d2338'} />
      <rect x="1220" y="1080" width="70" height="60" fill={darkWindow} />
      <path d="M200 1250 L270 980 L340 1250 Z" fill={snow ? '#1f3a3a' : '#0f1f24'} />
      <path d="M1580 1250 L1660 940 L1740 1250 Z" fill={snow ? '#1f3a3a' : '#0f1f24'} />
      {snow && (
        <>
          <path d="M248 1060 L270 980 L292 1060 Q270 1046 248 1060 Z" fill="#f8fafc" />
          <path d="M1636 1030 L1660 940 L1684 1030 Q1660 1016 1636 1030 Z" fill="#f8fafc" />
        </>
      )}

      {/* The house */}
      <rect x="380" y="880" width="560" height="370" fill={wall} />
      <path d="M350 892 L660 660 L970 892 Z" fill={roof} />
      {snow && <path d="M350 892 L660 660 L970 892 L940 892 L660 686 L380 892 Z" fill="#f8fafc" />}
      <rect x="800" y="700" width="50" height="110" fill={roof} />
      {snow && <rect x="796" y="694" width="58" height="14" rx="6" fill="#f8fafc" />}
      <rect x="460" y="940" width="110" height="100" rx="4" fill={darkWindow} />
      <rect x="750" y="940" width="110" height="100" rx="4" fill={darkWindow} />
      {lit > 0 && <circle cx="525" cy="1140" r="180" fill="url(#house-glow)" opacity={lit} />}
      <rect x="460" y="1090" width="130" height="100" rx="4" fill={kitchenWindow} />
      <rect x="523" y="1090" width="4" height="100" fill={wall} />
      <rect x="770" y="1090" width="110" height="100" rx="4" fill={darkWindow} />
      <rect x="650" y="1120" width="80" height="130" rx="4" fill={roof} />
      <circle cx="716" cy="1190" r="5" fill="#94a3b8" />

      {/* Ground */}
      <rect x="0" y="1250" width="1920" height="670" fill={ground} />
      <rect x="630" y="1250" width="120" height="16" fill={snow ? '#cbd5e1' : '#262e44'} />

      {snow &&
        FLAKES.map((f, i) => {
          const y = (f.y + frame * f.speed) % 1920;
          const x = f.x + Math.sin(frame / 30 + i) * 18;
          return <circle key={i} cx={x} cy={y} r={f.r} fill="#fff" opacity="0.85" />;
        })}
    </svg>
  );
};

function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
