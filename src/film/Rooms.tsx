/**
 * The rooms, drawn in a 1080×1080 space. Each orientation shows a window of it
 * (theme.ts roomView), so one drawing serves both. Layers: wall, people, then
 * the counter, couch or table in front of them, then speech bubbles.
 */
import React from 'react';
import { Figure } from './Characters';
import type { Backdrop, Person } from './script';
import { C, FONT, type Box } from './theme';

export interface RoomPerson {
  who: Person;
  enter: number;
}

export interface Bubble {
  who: 'maya' | 'devon';
  text: string;
  offscreen: boolean;
  /** 0→1 as the bubble appears. */
  shown: number;
}

interface RoomProps {
  backdrop: Exclude<Backdrop, 'house-dawn' | 'house-snow'>;
  view: Box;
  frame: number;
  people: RoomPerson[];
  speaking: Person | null;
  bubble: Bubble | null;
}

const ORDER: Person[] = ['maya', 'anika', 'rohan', 'devon'];
const NAMES: Record<Person, string> = { maya: 'Maya', devon: 'Devon', anika: 'Anika', rohan: 'Rohan' };

/** Where each person stands, spread across the middle of the room. */
function place(people: RoomPerson[], backdrop: RoomProps['backdrop']) {
  const sorted = [...people].sort((a, b) => ORDER.indexOf(a.who) - ORDER.indexOf(b.who));
  const n = sorted.length;
  const left = n === 2 ? 370 : 290;
  const right = n === 2 ? 710 : 790;
  const baseY = backdrop === 'kitchen' ? 860 : 905;
  return sorted.map((p, i) => {
    const kid = p.who === 'anika' || p.who === 'rohan';
    const x = n === 1 ? (backdrop === 'dining' ? 470 : 540) : left + ((right - left) * i) / (n - 1);
    const adultScale = n >= 3 ? 1.3 : 1.55;
    const scale = kid ? (p.who === 'anika' ? 0.95 : 0.85) : adultScale;
    return { ...p, x, y: baseY, scale, headTop: baseY - 300 * scale + 60 * scale };
  });
}

export const Room: React.FC<RoomProps> = ({ backdrop, view, frame, people, speaking, bubble }) => {
  const placed = place(people, backdrop);
  const adults = placed.filter((p) => p.who === 'maya' || p.who === 'devon');
  const kids = placed.filter((p) => p.who === 'anika' || p.who === 'rohan');

  return (
    <svg
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block' }}
      aria-hidden
    >
      <Defs />
      {backdrop === 'kitchen' && <KitchenBack />}
      {backdrop === 'living' && <LivingBack frame={frame} />}
      {backdrop === 'dining' && <DiningBack />}
      {[...adults, ...kids].map((p) => (
        <Figure key={p.who} who={p.who} x={p.x} y={p.y} scale={p.scale} frame={frame} speaking={speaking === p.who} enter={p.enter} />
      ))}
      {backdrop === 'kitchen' && <KitchenFront />}
      {backdrop === 'living' && <LivingFront />}
      {backdrop === 'dining' && <DiningFront />}
      {bubble && <SpeechBubble bubble={bubble} view={view} placed={placed} />}
    </svg>
  );
};

const SpeechBubble: React.FC<{ bubble: Bubble; view: Box; placed: ReturnType<typeof place> }> = ({ bubble, view, placed }) => {
  const width = 430;
  const height = 240;
  const speaker = placed.find((p) => p.who === bubble.who);
  const lift = (1 - bubble.shown) * 14;
  let x: number;
  let bottom: number;
  let tail: { x: number; y: number } | null = null;
  if (bubble.offscreen || !speaker) {
    x = view.x + view.w - width - 24;
    bottom = view.y + Math.min(view.h * 0.45, 420);
  } else {
    bottom = speaker.headTop - 30;
    x = Math.min(Math.max(speaker.x - width / 2, view.x + 20), view.x + view.w - width - 20);
    tail = { x: speaker.x, y: bottom };
  }
  return (
    <g opacity={bubble.shown} transform={`translate(0 ${lift})`}>
      {tail && <path d={`M${tail.x - 16} ${tail.y - 2} L${tail.x} ${tail.y + 22} L${tail.x + 16} ${tail.y - 2} Z`} fill={C.white} />}
      <foreignObject x={x} y={bottom - height} width={width} height={height}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div
            style={{
              background: C.white,
              borderRadius: 26,
              padding: '16px 22px 18px',
              boxShadow: '0 6px 18px rgba(15,23,42,0.18)',
              fontFamily: FONT,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: C.quiet }}>
              {NAMES[bubble.who]}
              {bubble.offscreen ? ' · from the kitchen' : ''}
            </div>
            <div style={{ fontSize: 30, lineHeight: 1.25, color: C.ink, marginTop: 4 }}>{bubble.text}</div>
          </div>
        </div>
      </foreignObject>
    </g>
  );
};

const Defs = () => (
  <defs>
    <linearGradient id="room-dawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#9cc9ec" />
      <stop offset="1" stopColor="#f8d6ae" />
    </linearGradient>
    <linearGradient id="room-night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#0b1430" />
      <stop offset="1" stopColor="#24305a" />
    </linearGradient>
    <radialGradient id="room-lamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" />
      <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="room-screen" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stopColor="#dbeafe" stopOpacity="0.35" />
      <stop offset="1" stopColor="#dbeafe" stopOpacity="0" />
    </radialGradient>
  </defs>
);

// ---------------------------------------------------------------------------
// Kitchen, morning

const KitchenBack = () => (
  <g>
    <rect x="0" y="0" width="1080" height="1080" fill="#f4ebdf" />
    <rect x="60" y="110" width="300" height="260" rx="10" fill="#d9c4a7" />
    <rect x="80" y="130" width="122" height="220" rx="6" fill="#e3d1b8" />
    <rect x="218" y="130" width="122" height="220" rx="6" fill="#e3d1b8" />
    <rect x="186" y="230" width="6" height="40" rx="3" fill="#8b7355" />
    <rect x="228" y="230" width="6" height="40" rx="3" fill="#8b7355" />
    <rect x="720" y="110" width="300" height="260" rx="10" fill="#d9c4a7" />
    <rect x="740" y="130" width="122" height="220" rx="6" fill="#e3d1b8" />
    <rect x="878" y="130" width="122" height="220" rx="6" fill="#e3d1b8" />
    <rect x="846" y="230" width="6" height="40" rx="3" fill="#8b7355" />
    <rect x="888" y="230" width="6" height="40" rx="3" fill="#8b7355" />
    <rect x="390" y="140" width="300" height="320" rx="8" fill="#ffffff" />
    <rect x="404" y="154" width="272" height="292" rx="4" fill="url(#room-dawn)" />
    <circle cx="610" cy="380" r="34" fill="#fde68a" opacity="0.9" />
    <rect x="537" y="154" width="6" height="292" fill="#ffffff" />
    <rect x="404" y="297" width="272" height="6" fill="#ffffff" />
    <rect x="380" y="460" width="320" height="16" rx="4" fill="#e9dcc8" />
    <path d="M630 460 L640 420 L670 420 L680 460 Z" fill="#c2410c" />
    <path d="M655 420 C640 390 632 380 640 366 C652 380 656 398 655 420 C660 396 672 378 686 372 C686 392 672 408 655 420 Z" fill="#15803d" />
    <line x1="540" y1="0" x2="540" y2="70" stroke="#57534e" strokeWidth="3" />
    <path d="M500 112 Q540 60 580 112 Z" fill="#334155" />
    <rect x="0" y="560" width="1080" height="40" fill="#cdbfab" />
    <rect x="0" y="600" width="1080" height="170" fill="#ece3d4" />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} x1={i * 90} y1="600" x2={i * 90} y2="770" stroke="#dfd3c1" strokeWidth="2" />
    ))}
    <line x1="0" y1="685" x2="1080" y2="685" stroke="#dfd3c1" strokeWidth="2" />
  </g>
);

const KitchenFront = () => (
  <g>
    <rect x="0" y="760" width="1080" height="34" fill="#e7e5e4" />
    <rect x="0" y="794" width="1080" height="286" fill="#52677a" />
    <line x1="360" y1="810" x2="360" y2="1080" stroke="#475a6b" strokeWidth="4" />
    <line x1="720" y1="810" x2="720" y2="1080" stroke="#475a6b" strokeWidth="4" />
    <rect x="806" y="704" width="48" height="58" rx="8" fill="#f8fafc" />
    <path d="M854 716 C878 716 878 750 854 750" fill="none" stroke="#f8fafc" strokeWidth="8" />
    <path d="M560 732 L700 732 Q690 762 630 762 Q570 762 560 732 Z" fill="#fef3c7" />
    <circle cx="600" cy="730" r="6" fill="#d97706" />
    <circle cx="626" cy="727" r="6" fill="#b45309" />
    <circle cx="652" cy="730" r="6" fill="#d97706" />
    <rect x="300" y="740" width="80" height="20" rx="6" fill="#1f2937" />
  </g>
);

// ---------------------------------------------------------------------------
// Living room, night

const LivingBack: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <rect x="0" y="0" width="1080" height="1080" fill="#273452" />
    <rect x="660" y="140" width="270" height="310" rx="8" fill="#d8dee9" opacity="0.5" />
    <rect x="672" y="152" width="246" height="286" rx="4" fill="url(#room-night)" />
    <circle cx="860" cy="220" r="28" fill="#f1f5f9" opacity="0.9" />
    {[0, 1, 2, 3, 4].map((i) => (
      <circle key={i} cx={700 + i * 44} cy={190 + ((i * 53) % 90)} r={2.2} fill="#fff" opacity={0.5 + 0.4 * Math.abs(Math.sin(frame / 20 + i))} />
    ))}
    <rect x="250" y="200" width="150" height="110" rx="6" fill="#b45309" opacity="0.65" />
    <rect x="264" y="214" width="122" height="82" rx="4" fill="#fde68a" opacity="0.5" />
    <circle cx="190" cy="330" r="220" fill="url(#room-lamp)" />
    <rect x="186" y="330" width="8" height="470" fill="#1e293b" />
    <path d="M140 330 L240 330 L220 260 L160 260 Z" fill="#fcd34d" />
    <rect x="220" y="560" width="640" height="320" rx="60" fill="#8c5e58" />
    <rect x="250" y="590" width="280" height="190" rx="40" fill="#9b6a63" />
    <rect x="550" y="590" width="280" height="190" rx="40" fill="#9b6a63" />
  </g>
);

const LivingFront = () => (
  <g>
    <circle cx="560" cy="700" r="230" fill="url(#room-screen)" />
    <rect x="150" y="700" width="120" height="380" rx="54" fill="#7a4f4a" />
    <rect x="810" y="700" width="120" height="380" rx="54" fill="#7a4f4a" />
    <rect x="200" y="840" width="680" height="240" rx="40" fill="#865751" />
    <path d="M250 880 C380 850 520 900 700 868 L740 1080 L230 1080 Z" fill="#0f766e" opacity="0.55" />
    <rect x="452" y="760" width="236" height="140" rx="10" fill="#475569" />
    <rect x="452" y="760" width="236" height="6" rx="3" fill="#bfdbfe" />
    <rect x="430" y="896" width="280" height="14" rx="6" fill="#334155" />
  </g>
);

// ---------------------------------------------------------------------------
// Dining table, evening

const DiningBack = () => (
  <g>
    <rect x="0" y="0" width="1080" height="1080" fill="#d9c9b3" />
    <rect x="0" y="0" width="1080" height="380" fill="#cdbba2" opacity="0.6" />
    <rect x="110" y="150" width="250" height="310" rx="8" fill="#f8fafc" opacity="0.7" />
    <rect x="122" y="162" width="226" height="286" rx="4" fill="url(#room-night)" />
    <circle cx="300" cy="220" r="5" fill="#fff" opacity="0.8" />
    <circle cx="180" cy="260" r="3" fill="#fff" opacity="0.6" />
    <rect x="740" y="190" width="200" height="150" rx="6" fill="#f8fafc" />
    <circle cx="800" cy="260" r="34" fill="#0f766e" opacity="0.7" />
    <rect x="828" y="226" width="80" height="80" rx="6" fill="#f59e0b" opacity="0.7" />
    <circle cx="540" cy="300" r="330" fill="url(#room-lamp)" />
    <line x1="540" y1="0" x2="540" y2="150" stroke="#44403c" strokeWidth="3" />
    <path d="M480 200 Q540 120 600 200 Z" fill="#292524" />
  </g>
);

const DiningFront = () => (
  <g>
    <circle cx="560" cy="650" r="240" fill="url(#room-screen)" />
    <rect x="0" y="800" width="1080" height="44" fill="#7c5a3c" />
    <rect x="0" y="844" width="1080" height="236" fill="#6b4c32" />
    <rect x="610" y="664" width="250" height="140" rx="10" fill="#9ca3af" />
    <rect x="610" y="664" width="250" height="6" rx="3" fill="#bfdbfe" />
    <rect x="300" y="742" width="54" height="60" rx="8" fill="#f8fafc" />
    <path d="M354 754 C378 754 378 788 354 788" fill="none" stroke="#f8fafc" strokeWidth="8" />
  </g>
);
