/**
 * Two slides of the Dubai pitch deck, redrawn in its style so they can be
 * rendered as 2560×1440 pictures like the deck's other slides:
 *
 * - DemoSlide (slide 4): the frame the 2-minute demo video is placed over.
 * - ArchitectureSlide (slide 10): the architecture diagram.
 */
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ArchitectureDiagram } from './Architecture';
import { DECK } from './deck';

/** Where slide 4's video sits, in slide pixels; the deck script places the video here. */
export const DEMO_VIDEO_BOX = { x: 120, y: 488, w: 1440, h: 810 } as const;

const Title: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div
    style={{
      position: 'absolute',
      left: DECK.margin,
      top,
      fontFamily: DECK.serif,
      fontWeight: 600,
      fontSize: 96,
      lineHeight: 1.2,
      color: DECK.ink,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

const Footer: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: 'absolute', left: DECK.margin, right: DECK.margin, top, fontFamily: DECK.sans, fontSize: 30, lineHeight: 1.45, color: DECK.body }}>
    {children}
  </div>
);

const MOMENTS: [string, string][] = [
  ['The night shift.', 'What Fortuna checked while the family slept.'],
  ['The rule changed.', 'The 110% safe harbor, fixed with $3,240 of withholding.'],
  ['Its own mistake.', 'A wash sale it caught in its own plan.'],
  ['“We’re keeping it.”', 'A trade-off remembered, with a point to revisit.'],
  ['The handoff.', 'A CPA email Maya reviews and sends herself.'],
];

export const DemoSlide: React.FC = () => {
  const v = DEMO_VIDEO_BOX;
  const colX = v.x + v.w + 80;
  return (
    <AbsoluteFill style={{ background: DECK.bg }}>
      <Title top={97}>Meet Fortuna by Berth</Title>
      <div style={{ position: 'absolute', left: DECK.margin, top: 248, fontFamily: DECK.sans, fontSize: 44, lineHeight: '64px', color: DECK.body }}>
        The finance specialist inside their everyday assistant. It reads household records overnight,
        <br />
        checks tax, portfolio and benefits against cited rules, and proposes actions the family
        <br />
        approves. It never moves money.
      </div>

      {/* The video goes here; the frame shows if the deck is printed without it. */}
      <div style={{ position: 'absolute', left: v.x - 3, top: v.y - 3, width: v.w + 6, height: v.h + 6, background: DECK.border, borderRadius: 6 }} />
      <div
        style={{
          position: 'absolute',
          left: v.x,
          top: v.y,
          width: v.w,
          height: v.h,
          background: '#1f3b2d',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: DECK.serif,
          fontSize: 52,
          color: '#f6f1e4',
        }}
      >
        Fortuna at work · 2 minutes
      </div>

      <div style={{ position: 'absolute', left: colX, top: v.y - 6, width: DECK.width - DECK.margin - colX }}>
        <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 48, color: DECK.ink, lineHeight: 1.2 }}>In the film</div>
        <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 30 }}>
          {MOMENTS.map(([lead, rest], i) => (
            <div key={lead} style={{ display: 'flex', gap: 26 }}>
              <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 44, lineHeight: '48px', color: DECK.gold, width: 28, flexShrink: 0 }}>{i + 1}</div>
              <div style={{ fontFamily: DECK.sans, fontSize: 32, lineHeight: 1.42, color: DECK.body }}>
                <span style={{ fontWeight: 700, color: DECK.ink }}>{lead}</span> {rest}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Footer top={1326}>
        The Patels are a fictional family and their records are made up. Not tax or investment advice.{' '}
        <span style={{ fontWeight: 700, color: DECK.ink }}>Watch online:</span> <span style={{ whiteSpace: 'nowrap' }}>berth-fortuna.vercel.app/?cut=2min</span>
      </Footer>
    </AbsoluteFill>
  );
};

export const ArchitectureSlide: React.FC = () => (
  <AbsoluteFill style={{ background: DECK.bg }}>
    <Title top={123}>How Fortuna works</Title>
    <div style={{ position: 'absolute', left: DECK.margin, top: 272, fontFamily: DECK.sans, fontSize: 44, color: DECK.body, whiteSpace: 'nowrap' }}>
      Fortuna proposes, the family approves, and every decision is journaled. It never moves money.
    </div>
    <ArchitectureDiagram style={{ position: 'absolute', left: DECK.margin, top: 390 }} />
    <Footer top={1326}>
      <span style={{ fontWeight: 700, color: DECK.ink }}>Open:</span> demo code, rule files and skills at github.com/zen-lizhen/berth-fortuna (MIT).{' '}
      <span style={{ fontWeight: 700, color: DECK.ink }}>Live prototype, no login:</span> berth-fortuna.vercel.app
    </Footer>
  </AbsoluteFill>
);
