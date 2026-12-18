/**
 * The Patels as flat cartoon busts, drawn in SVG. Each figure is drawn in a
 * 200×300 box and placed by the centre of its bottom edge, so a counter, table
 * or couch drawn in front of it hides the waist.
 */
import React from 'react';
import type { Person } from './script';

interface PersonProps {
  who: Person;
  /** Bottom centre, in room coordinates. */
  x: number;
  y: number;
  scale: number;
  frame: number;
  speaking: boolean;
  /** 0 = not yet in, 1 = in place. */
  enter?: number;
}

const LOOK: Record<Person, { skin: string; shade: string; hair: string; top: string; seed: number }> = {
  maya: { skin: '#b9805a', shade: '#9c6644', hair: '#1e1a18', top: '#0f766e', seed: 0 },
  devon: { skin: '#9a6646', shade: '#7e5236', hair: '#151312', top: '#1e3a5f', seed: 37 },
  anika: { skin: '#b07650', shade: '#935f3e', hair: '#1e1a18', top: '#f59e0b', seed: 71 },
  rohan: { skin: '#a96e4a', shade: '#8c5a3a', hair: '#1e1a18', top: '#dc2626', seed: 103 },
};

export const Figure: React.FC<PersonProps> = ({ who, x, y, scale, frame, speaking, enter = 1 }) => {
  const look = LOOK[who];
  const kid = who === 'anika' || who === 'rohan';

  // Blink for 5 frames every few seconds; each person on their own rhythm.
  const cycle = 96 + (look.seed % 40);
  const blinking = (frame + look.seed) % cycle < 5;
  const eyeRy = blinking ? 0.9 : 6.5;

  // Mouth opens and closes while the person is speaking.
  const open = speaking ? 2 + 7 * Math.abs(Math.sin(frame * 0.85 + look.seed)) : 0;

  const bob = Math.sin(frame / 24 + look.seed) * 2.2;
  const slide = (1 - enter) * 320;
  const tx = x - 100 * scale + slide;
  const ty = y - 300 * scale + bob;

  const torso = kid
    ? 'M42 300 C42 252 66 226 100 226 C134 226 158 252 158 300 Z'
    : 'M18 300 C18 236 48 204 100 204 C152 204 182 236 182 300 Z';

  return (
    <g transform={`translate(${tx} ${ty}) scale(${scale})`} opacity={enter}>
      {/* Hair that falls behind the head */}
      {who === 'maya' && (
        <path
          d="M46 112 C40 46 160 46 154 112 C160 150 164 190 158 214 C150 222 136 220 130 206 L70 206 C64 220 50 222 42 214 C36 190 40 150 46 112 Z"
          fill={look.hair}
        />
      )}
      {who === 'anika' && (
        <>
          <circle cx="38" cy="122" r="22" fill={look.hair} />
          <circle cx="162" cy="122" r="22" fill={look.hair} />
          <circle cx="52" cy="112" r="5" fill="#ec4899" />
          <circle cx="148" cy="112" r="5" fill="#ec4899" />
        </>
      )}

      {/* Body */}
      <path d={torso} fill={look.top} />
      <rect x="84" y={kid ? 168 : 160} width="32" height={kid ? 62 : 50} rx="10" fill={look.shade} />
      {who === 'maya' && <path d="M84 205 L100 234 L116 205 Z" fill={look.shade} />}
      {who === 'devon' && (
        <>
          <path d="M82 206 L100 230 L91 240 L74 214 Z" fill="#dbe4ef" />
          <path d="M118 206 L100 230 L109 240 L126 214 Z" fill="#dbe4ef" />
        </>
      )}
      {who === 'rohan' && <circle cx="100" cy="262" r="12" fill="#fde68a" />}

      {/* Head */}
      <ellipse cx="51" cy="124" rx="8" ry="12" fill={look.shade} />
      <ellipse cx="149" cy="124" rx="8" ry="12" fill={look.shade} />
      <ellipse cx="100" cy="118" rx="50" ry="58" fill={look.skin} />
      {who === 'maya' && (
        <>
          <circle cx="50" cy="141" r="4" fill="#eab308" />
          <circle cx="150" cy="141" r="4" fill="#eab308" />
        </>
      )}

      {/* Hair on top */}
      {who === 'maya' && (
        <path d="M50 118 C46 60 150 48 153 112 C140 90 120 78 96 80 C78 82 60 96 50 118 Z" fill={look.hair} />
      )}
      {who === 'devon' && (
        <>
          <path d="M50 108 C46 58 154 56 150 108 C146 92 136 80 118 76 C100 72 76 74 62 86 C56 92 52 100 50 108 Z" fill={look.hair} />
          <path
            d="M53 128 C56 176 84 190 100 190 C116 190 144 176 147 128 C142 160 124 174 100 174 C76 174 58 160 53 128 Z"
            fill={look.hair}
            opacity="0.85"
          />
        </>
      )}
      {who === 'anika' && (
        <path d="M50 112 C48 56 152 56 150 112 C138 84 62 84 50 112 Z" fill={look.hair} />
      )}
      {who === 'rohan' && (
        <>
          <path d="M52 106 C50 60 150 58 148 106 C130 88 70 88 52 106 Z" fill={look.hair} />
          <path d="M94 66 C88 44 112 38 110 60" fill="none" stroke={look.hair} strokeWidth="7" strokeLinecap="round" />
        </>
      )}

      {/* Face */}
      <path d="M72 104 Q82 98 92 103" fill="none" stroke={look.hair} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M108 103 Q118 98 128 104" fill="none" stroke={look.hair} strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="82" cy="122" rx="5.2" ry={eyeRy} fill="#1b1b1f" />
      <ellipse cx="118" cy="122" rx="5.2" ry={eyeRy} fill="#1b1b1f" />
      {who === 'devon' && (
        <g fill="rgba(255,255,255,0.12)" stroke="#262626" strokeWidth="3">
          <rect x="66" y="110" width="31" height="24" rx="9" />
          <rect x="103" y="110" width="31" height="24" rx="9" />
          <line x1="97" y1="119" x2="103" y2="119" />
        </g>
      )}
      <path d="M100 128 Q95 141 102 143" fill="none" stroke={look.shade} strokeWidth="3" strokeLinecap="round" />
      <circle cx="72" cy="142" r="8" fill="#e0726a" opacity="0.16" />
      <circle cx="128" cy="142" r="8" fill="#e0726a" opacity="0.16" />
      {open > 0.5 ? (
        <ellipse cx="100" cy="155" rx="9" ry={open} fill="#5b1d1d" />
      ) : (
        <path d="M88 153 Q100 161 112 153" fill="none" stroke="#5b1d1d" strokeWidth="3.2" strokeLinecap="round" />
      )}
    </g>
  );
};
