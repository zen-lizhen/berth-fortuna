/**
 * Fortuna's architecture, drawn for the pitch deck (slide 10) and animated in
 * the pitch video. One drawing, 2320×900 deck pixels; `reveal` fades each part
 * in for the video and defaults to everything shown for the slide.
 */
import React from 'react';
import { BookOpen, Check, Cloud, Cpu, Database, MessageSquare, Puzzle, Server, Users } from 'lucide-react';
import { CompassMark } from '../brand/Marks';
import { DECK } from './deck';

export const ARCH_SIZE = { w: 2320, h: 900 } as const;

export type ArchPart =
  | 'family'
  | 'assistant'
  | 'talk'
  | 'fortuna'
  | 'step0'
  | 'step1'
  | 'step2'
  | 'step3'
  | 'ledger'
  | 'knowledge'
  | 'context'
  | 'runtime'
  | 'rail'
  | 'guard0'
  | 'guard1'
  | 'guard2'
  | 'guard3'
  | 'guard4';

export type Reveal = (part: ArchPart) => number;
const ALL: Reveal = () => 1;
const NONE: Reveal = () => 0;

const STEPS = ['Reads records overnight', 'Applies cited rules', 'Checks its own plan', 'Proposes with evidence'];

const LAYERS: { part: ArchPart; tag: string; title: string; body: string; Icon: typeof Database }[] = [
  { part: 'ledger', tag: 'Layer 1 · records', title: 'Open ledger', body: 'Positions, cash flow, deadlines and the journal. Local-first.', Icon: Database },
  { part: 'knowledge', tag: 'Layer 2 · rules', title: 'Open knowledge', body: 'Tax and benefits rules as files, each citing its source.', Icon: BookOpen },
  { part: 'context', tag: 'Layer 3 · memory and skills', title: 'Open context', body: 'What the family decided and why, installed as skills.', Icon: Puzzle },
];

export const GUARDS = [
  'No bank credentials for the first check',
  'Every alert cites its rule and evidence',
  'The family approves every proposal',
  'Every decision journaled, with its reason',
  'Never moves money: no access to move funds at a bank or broker',
];

const MAIN_W = 1760;
const RAIL_X = 1820;
const ROW_A = { y: 0, h: 190 };
const ROW_B = { y: 260, h: 260 };
const ROW_C = { y: 580, h: 220 };
const ROW_D = { y: 830, h: 70 };
const FAMILY_W = 700;
const ASSIST_X = 840;
const LAYER_W = (MAIN_W - 2 * 40) / 3;

/** Fades and lifts a part in as its reveal goes from 0 to 1. */
const shown = (r: number): React.CSSProperties => ({ opacity: r, transform: `translateY(${(1 - r) * 24}px)` });

const cardStyle: React.CSSProperties = {
  position: 'absolute',
  boxSizing: 'border-box',
  background: DECK.card,
  border: `2px solid ${DECK.border}`,
  borderRadius: 36,
};

/** A gold ring around a card the narration is talking about. */
const glowing = (g: number): React.CSSProperties =>
  g > 0 ? { borderColor: DECK.gold, boxShadow: `0 0 0 ${10 * g}px rgba(185,138,40,${0.25 * g})` } : {};

const titleStyle: React.CSSProperties = { fontFamily: DECK.serif, fontWeight: 600, fontSize: 44, color: DECK.ink, lineHeight: 1.2 };
const bodyStyle: React.CSSProperties = { fontFamily: DECK.sans, fontSize: 30, color: DECK.body, lineHeight: 1.4 };
const tagStyle: React.CSSProperties = {
  fontFamily: DECK.sans,
  fontWeight: 600,
  fontSize: 22,
  letterSpacing: '0.14em',
  textTransform: 'uppercase',
  color: DECK.gold,
};

/** A horizontal arrow with a small label, for the family ↔ assistant gap. */
const HArrow: React.FC<{ x: number; y: number; w: number; dir: 1 | -1; label: string; labelAbove: boolean }> = ({ x, y, w, dir, label, labelAbove }) => (
  <>
    <svg style={{ position: 'absolute', left: x, top: y - 12, overflow: 'visible' }} width={w} height={24}>
      <line x1={dir === 1 ? 6 : 22} y1={12} x2={dir === 1 ? w - 22 : w - 6} y2={12} stroke={DECK.ink} strokeWidth={4} strokeLinecap="round" />
      <polygon points={dir === 1 ? `${w - 4},12 ${w - 24},2 ${w - 24},22` : `4,12 24,2 24,22`} fill={DECK.ink} />
    </svg>
    <div style={{ position: 'absolute', left: x - 30, width: w + 60, top: labelAbove ? y - 52 : y + 18, textAlign: 'center', fontFamily: DECK.sans, fontSize: 24, fontWeight: 500, color: DECK.body }}>
      {label}
    </div>
  </>
);

/** A vertical line with arrowheads at both ends. */
const VLink: React.FC<{ x: number; y1: number; y2: number; heads: 'both' | 'down' }> = ({ x, y1, y2, heads }) => (
  <svg style={{ position: 'absolute', left: x - 14, top: y1, overflow: 'visible' }} width={28} height={y2 - y1}>
    <line x1={14} y1={heads === 'both' ? 18 : 2} x2={14} y2={y2 - y1 - 18} stroke={DECK.ink} strokeWidth={4} strokeLinecap="round" />
    {heads === 'both' && <polygon points="14,0 4,20 24,20" fill={DECK.ink} />}
    <polygon points={`14,${y2 - y1} 4,${y2 - y1 - 20} 24,${y2 - y1 - 20}`} fill={DECK.ink} />
  </svg>
);

export const ArchitectureDiagram: React.FC<{ reveal?: Reveal; glow?: Reveal; rail?: boolean; style?: React.CSSProperties }> = ({
  reveal = ALL,
  glow = NONE,
  rail = true,
  style,
}) => {
  const r = reveal;
  const g = glow;
  const stepW = (MAIN_W - 2 * 48 - 3 * 56) / 4;
  return (
    <div style={{ position: 'relative', width: ARCH_SIZE.w, height: ARCH_SIZE.h, ...style }}>
      {/* Row A: the family and the assistant they already use */}
      <div style={{ ...cardStyle, left: 0, top: ROW_A.y, width: FAMILY_W, height: ROW_A.h, padding: '34px 40px', ...glowing(g('family')), ...shown(r('family')) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <Users size={44} color={DECK.ink} strokeWidth={2.2} />
          <div style={titleStyle}>The family</div>
        </div>
        <div style={{ ...bodyStyle, marginTop: 12 }}>Asks, then approves or dismisses each proposal. Sends the CPA brief.</div>
      </div>
      <div style={shown(r('talk'))}>
        <HArrow x={FAMILY_W + 14} y={ROW_A.y + 70} w={ASSIST_X - FAMILY_W - 28} dir={1} label="asks" labelAbove />
        <HArrow x={FAMILY_W + 14} y={ROW_A.y + 124} w={ASSIST_X - FAMILY_W - 28} dir={-1} label="proposals" labelAbove={false} />
      </div>
      <div style={{ ...cardStyle, left: ASSIST_X, top: ROW_A.y, width: MAIN_W - ASSIST_X, height: ROW_A.h, padding: '34px 40px', ...glowing(g('assistant')), ...shown(r('assistant')) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <MessageSquare size={42} color={DECK.ink} strokeWidth={2.2} />
          <div style={titleStyle}>Everyday AI assistant</div>
        </div>
        <div style={{ ...bodyStyle, marginTop: 12 }}>The one the family already uses. No new app: Fortuna's skills run inside it.</div>
      </div>

      {/* Row B: Fortuna, the specialist */}
      <div style={shown(r('fortuna'))}>
        <VLink x={ASSIST_X + (MAIN_W - ASSIST_X) / 2} y1={ROW_A.h + 8} y2={ROW_B.y - 8} heads="both" />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: ROW_B.y,
            width: MAIN_W,
            height: ROW_B.h,
            boxSizing: 'border-box',
            background: DECK.ink,
            borderRadius: 36,
            padding: '34px 48px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <CompassMark size={62} tone="dark" />
            <div style={{ ...titleStyle, color: '#f6f1e4' }}>Fortuna by Berth · the specialist</div>
            <div style={{ marginLeft: 'auto', fontFamily: DECK.sans, fontSize: 26, color: '#d9c48f' }}>Proposes. Never executes.</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginTop: 30 }}>
            {STEPS.map((text, i) => (
              <React.Fragment key={text}>
                {i > 0 && (
                  <svg width={56} height={24} style={{ flexShrink: 0, ...shown(r(`step${i}` as ArchPart)) }}>
                    <line x1={10} y1={12} x2={36} y2={12} stroke="#d9c48f" strokeWidth={4} strokeLinecap="round" />
                    <polygon points="48,12 32,3 32,21" fill="#d9c48f" />
                  </svg>
                )}
                <div
                  style={{
                    width: stepW,
                    height: 92,
                    flexShrink: 0,
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    padding: '0 22px',
                    borderRadius: 22,
                    background: 'rgba(255,255,255,0.08)',
                    border: '2px solid rgba(255,255,255,0.18)',
                    ...shown(r(`step${i}` as ArchPart)),
                  }}
                >
                  <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 40, color: '#d9c48f' }}>{i + 1}</div>
                  <div style={{ fontFamily: DECK.sans, fontWeight: 500, fontSize: 29, lineHeight: 1.25, color: '#f6f1e4' }}>{text}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Row C: three open layers */}
      {LAYERS.map(({ part, tag, title, body, Icon }, i) => {
        const x = i * (LAYER_W + 40);
        return (
          <div key={part} style={shown(r(part))}>
            <VLink x={x + LAYER_W / 2} y1={ROW_B.y + ROW_B.h + 6} y2={ROW_C.y - 6} heads="both" />
            <div style={{ ...cardStyle, left: x, top: ROW_C.y, width: LAYER_W, height: ROW_C.h, padding: '28px 36px', ...glowing(g(part)) }}>
              <div style={tagStyle}>{tag}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
                <Icon size={38} color={DECK.ink} strokeWidth={2.2} />
                <div style={titleStyle}>{title}</div>
              </div>
              <div style={{ ...bodyStyle, marginTop: 10 }}>{body}</div>
            </div>
          </div>
        );
      })}

      {/* Row D: where it runs */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: ROW_D.y,
          width: MAIN_W,
          height: ROW_D.h,
          borderRadius: ROW_D.h / 2,
          background: DECK.wash,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
          fontFamily: DECK.sans,
          fontSize: 30,
          color: DECK.body,
          ...(g('runtime') > 0 ? { boxShadow: `0 0 0 ${10 * g('runtime')}px rgba(185,138,40,${0.25 * g('runtime')})` } : {}),
          ...shown(r('runtime')),
        }}
      >
        <span style={{ fontWeight: 700, color: DECK.ink }}>Runs where you choose</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Server size={30} color={DECK.ink} /> private deployment
        </span>
        <span style={{ color: DECK.gold }}>·</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Cloud size={30} color={DECK.ink} /> hosted
        </span>
        <span style={{ color: DECK.gold }}>·</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Cpu size={30} color={DECK.ink} /> any model you trust
        </span>
      </div>

      {rail && <Guardrails reveal={r} style={{ position: 'absolute', left: RAIL_X, top: 0 }} />}
    </div>
  );
};

/** The guardrails card: beside the diagram on the slide, placed on its own in the video. */
export const Guardrails: React.FC<{ reveal?: Reveal; height?: number; style?: React.CSSProperties }> = ({ reveal = ALL, height = ARCH_SIZE.h, style }) => {
  const r = reveal;
  return (
    <div style={{ ...cardStyle, position: 'absolute', width: ARCH_SIZE.w - RAIL_X, height, padding: '40px 40px', ...shown(r('rail')), ...style }}>
      <div style={{ ...titleStyle, fontSize: 48 }}>Guardrails</div>
      <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 30 }}>
        {GUARDS.map((text, i) => (
          <div key={text} style={{ display: 'flex', gap: 18, alignItems: 'flex-start', ...shown(r(`guard${i}` as ArchPart)) }}>
            <div
              style={{
                width: 44,
                height: 44,
                flexShrink: 0,
                borderRadius: 22,
                background: DECK.gold,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 2,
              }}
            >
              <Check size={28} color="#fff" strokeWidth={3} />
            </div>
            <div style={{ ...bodyStyle, fontSize: 32, lineHeight: 1.35, color: i === GUARDS.length - 1 ? DECK.ink : DECK.body, fontWeight: i === GUARDS.length - 1 ? 600 : 400 }}>{text}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
