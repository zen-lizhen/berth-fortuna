/**
 * The pitch video's narration scenes, one per section of the script. Each one
 * is drawn from `t`, seconds into the pitch, and times its parts to the
 * sentences in narration.ts, so retiming the narration retimes the pictures.
 * Every scene keeps the camera corner (FACE) and the caption line clear.
 */
import React from 'react';
import {
  Baby,
  Bot,
  Briefcase,
  Building2,
  Check,
  Cloud,
  Coins,
  FileText,
  GraduationCap,
  History,
  Home,
  Hourglass,
  Landmark,
  Lock,
  Plug,
  Receipt,
  Search,
  Server,
  TrendingUp,
  Unplug,
  Users,
  X,
} from 'lucide-react';
import { BerthWordmark, CompassMark, FortunaLockup } from '../brand/Marks';
import { Figure } from '../film/Characters';
import { F } from '../film/figures';
import { ARCH_SIZE, ArchitectureDiagram, type ArchPart } from './Architecture';
import { DECK } from './deck';
import { Abs, Chip, FACE, IconDot, SceneHead, T, VCard, VIDEO, clamp01, easeInOut, fadeUp, held, ramp } from './kit';
import { TIMED, cue } from './narration';

export interface SceneProps {
  t: number;
  frame: number;
}

const M = VIDEO.margin;
const RIGHT = VIDEO.width - M;

/** When a sentence ends. */
const until = (id: string) => TIMED.find((s) => s.id === id)!.end;
/** A point part-way through a sentence, as a share of its length. */
const within = (id: string, share: number) => cue(id) + (until(id) - cue(id)) * share;

/** Counts a figure like "$3,550" or "11.3%" up from zero. */
function countUp(target: string, p: number): string {
  const m = target.match(/^([^0-9]*)([0-9,]+(?:\.[0-9]+)?)(.*)$/);
  if (!m) return target;
  const [, pre, num, post] = m;
  const value = Number(num.replace(/,/g, ''));
  const decimals = num.includes('.') ? num.split('.')[1].length : 0;
  const shown = value * easeInOut(p);
  return pre + shown.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + post;
}

const XMark: React.FC<{ p: number }> = ({ p }) => (
  <div style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flexShrink: 0 }}>
    <IconDot size={36} bg="#a3402b">
      <X size={22} color="#fff" strokeWidth={3} />
    </IconDot>
  </div>
);

const OkMark: React.FC<{ p: number; size?: number }> = ({ p, size = 34 }) => (
  <div style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flexShrink: 0 }}>
    <IconDot size={size} bg="#2f7d4f">
      <Check size={size * 0.62} color="#fff" strokeWidth={3} />
    </IconDot>
  </div>
);

// ---------------------------------------------------------------------------
// 0:00 The problem

const COMPLEXITY: { label: string; Icon: typeof Users }[] = [
  { label: 'Two incomes', Icon: Briefcase },
  { label: 'Equity pay', Icon: TrendingUp },
  { label: 'Childcare', Icon: Baby },
  { label: 'A mortgage', Icon: Home },
  { label: 'Investments in several places', Icon: Landmark },
];

const LOSSES: { value: string; label: string; share: number }[] = [
  { value: F.matchLeftBehind, label: 'of employer match left behind', share: 0.08 },
  { value: F.credit2026, label: 'childcare credit missed', share: 0.32 },
  { value: F.tlhBenefit2026, label: 'paid in avoidable tax', share: 0.46 },
  { value: F.nvdaNow, label: 'in one stock, without seeing it', share: 0.64 },
];

const SYSTEMS = ['Payroll and benefits', 'Tax return', 'Investments'];

export const ProblemScene: React.FC<SceneProps> = ({ t, frame }) => {
  const head = ramp(t, cue('a1') - 0.2);
  const chipsOut = 1 - ramp(t, cue('a4') - 0.3, 0.5);
  const band = ramp(t, cue('a5') - 0.2);
  const spread = easeInOut((t - cue('a5')) / Math.max(1, until('a5') - cue('a5')));
  return (
    <>
      <SceneHead kicker="The problem" title="Meet the Patels" p={head} />
      <Abs x={M} y={186} style={{ ...T.body, fontSize: 30, ...fadeUp(ramp(t, cue('a1') + 0.6)) }}>
        A fictional family, but a familiar one.
      </Abs>

      {/* The family */}
      <VCard x={M} y={250} w={520} h={400} p={ramp(t, cue('a1') + 0.3)} style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 28, top: 22, ...T.kicker, fontSize: 18 }}>The Patels · fictional</div>
        <svg width={516} height={396} viewBox="0 0 520 400" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Figure who="maya" x={190} y={430} scale={1.05} frame={frame} speaking={false} />
          <Figure who="devon" x={340} y={430} scale={1.1} frame={frame} speaking={false} />
          <Figure who="anika" x={88} y={430} scale={0.72} frame={frame} speaking={false} />
          <Figure who="rohan" x={448} y={430} scale={0.66} frame={frame} speaking={false} />
        </svg>
      </VCard>

      {/* What they juggle; nothing is broken */}
      <Abs x={670} y={262} w={RIGHT - 670} style={{ display: 'flex', flexWrap: 'wrap', gap: 18, opacity: chipsOut }}>
        {COMPLEXITY.map(({ label, Icon }, i) => (
          <Chip key={label} p={ramp(t, within('a2', i / COMPLEXITY.length))}>
            <Icon size={28} color={DECK.ink} />
            {label}
            <OkMark p={ramp(t, cue('a3') + i * 0.12, 0.35)} size={30} />
          </Chip>
        ))}
      </Abs>
      <Abs x={670} y={440} style={{ fontFamily: DECK.serif, fontStyle: 'italic', fontSize: 46, color: DECK.ink, opacity: Math.min(ramp(t, cue('a3')), chipsOut) }}>
        Nothing is broken.
      </Abs>

      {/* What it cost them last year */}
      <Abs x={670} y={248} style={{ ...T.kicker, opacity: ramp(t, cue('a4')) }}>
        Yet last year
      </Abs>
      {LOSSES.map(({ value, label, share }, i) => {
        const at = within('a4', share);
        const p = ramp(t, at - 0.2, 0.5);
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <VCard key={label} x={670 + col * 590} y={290 + row * 172} w={570} h={154} p={p}>
            <div style={{ ...T.stat, fontSize: 60, color: i === 3 ? '#a3402b' : DECK.ink }}>{countUp(value, clamp01((t - at) / 0.9))}</div>
            <div style={{ ...T.body, marginTop: 8 }}>{label}</div>
          </VCard>
        );
      })}

      {/* Lost in the gaps between systems */}
      <Abs x={M} y={690} w={1340} h={220} style={{ opacity: band }}>
        <div style={{ ...T.small, fontSize: 24, fontWeight: 600, color: DECK.body }}>Not one big mistake.</div>
        {SYSTEMS.map((name, i) => {
          const w = 360;
          const gap = 16 + 70 * spread;
          const x = 160 + i * (w + gap) - (gap - 16);
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: x,
                top: 44,
                width: w,
                height: 76,
                boxSizing: 'border-box',
                borderRadius: 18,
                background: DECK.ink,
                color: '#f6f1e4',
                fontFamily: DECK.sans,
                fontWeight: 600,
                fontSize: 27,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {name}
            </div>
          );
        })}
        {[0, 1].map((gapIndex) =>
          [0, 1, 2].map((k) => {
            const w = 360;
            const gap = 16 + 70 * spread;
            const gx = 160 + (gapIndex + 1) * (w + gap) - gap - (gap - 16) + gap / 2;
            const cycle = 42;
            const phase = ((frame + k * 14 + gapIndex * 7) % cycle) / cycle;
            const y = 90 + phase * 70;
            return (
              <div
                key={`${gapIndex}-${k}`}
                style={{
                  position: 'absolute',
                  left: gx - 10,
                  top: y,
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  background: DECK.gold,
                  opacity: spread * (1 - phase),
                }}
              />
            );
          }),
        )}
        <div style={{ position: 'absolute', left: 0, top: 158, fontFamily: DECK.serif, fontWeight: 600, fontSize: 42, color: DECK.ink, ...fadeUp(ramp(t, cue('a6'))) }}>
          They lose it quietly, in the gaps between systems.
        </div>
      </Abs>
    </>
  );
};

// ---------------------------------------------------------------------------
// 0:30 Why existing tools fail

const ToolCard: React.FC<{ x: number; p: number; Icon: typeof Bot; title: string; children: React.ReactNode }> = ({ x, p, Icon, title, children }) => (
  <VCard x={x} y={236} w={560} h={340} p={p}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <IconDot size={56}>
        <Icon size={30} color="#f6f1e4" />
      </IconDot>
      <div style={T.cardTitle}>{title}</div>
    </div>
    <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>{children}</div>
  </VCard>
);

const Row: React.FC<{ p: number; mark: 'x' | 'ok' | 'none'; children: React.ReactNode }> = ({ p, mark, children }) => (
  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', ...fadeUp(p, 12) }}>
    {mark === 'x' && <XMark p={p} />}
    {mark === 'ok' && <OkMark p={p} />}
    <div style={{ ...T.body, fontSize: 26 }}>{children}</div>
  </div>
);

export const ToolsScene: React.FC<SceneProps> = ({ t }) => {
  const head = ramp(t, cue('b1') - 0.3);
  const past = ramp(t, cue('b1') + 0.4, 1.2);
  return (
    <>
      <SceneHead kicker="Why existing tools fail" title="Nothing they already have catches this" p={head} />

      <ToolCard x={M} p={ramp(t, cue('b1'))} Icon={History} title="Budget apps">
        <div style={{ fontFamily: DECK.serif, fontStyle: 'italic', fontSize: 38, color: DECK.ink }}>They look backward.</div>
        <svg width={480} height={130} viewBox="0 0 480 130">
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const h = [60, 85, 70, 95, 80, 64][i] * past;
            return <rect key={i} x={20 + i * 62} y={110 - h} width={40} height={h} rx={6} fill={DECK.border} />;
          })}
          <line x1={420} y1={20} x2={420} y2={112} stroke={DECK.gold} strokeWidth={3} strokeDasharray="6 6" />
          <text x={428} y={40} fontFamily="Inter" fontSize={20} fill={DECK.body}>
            today
          </text>
          <line x1={0} y1={112} x2={480} y2={112} stroke={DECK.body} strokeWidth={2} />
        </svg>
      </ToolCard>

      <ToolCard x={M + 590} p={ramp(t, cue('b2'))} Icon={Landmark} title="AUM wealth managers">
        <Row p={ramp(t, within('b2', 0.12))} mark="x">
          Expensive: a fee on assets that eats into family wealth, year after year
        </Row>
        <Row p={ramp(t, within('b2', 0.62))} mark="x">
          Manage one slice of assets, not the family's whole situation
        </Row>
      </ToolCard>

      <ToolCard x={M + 1180} p={ramp(t, cue('b3'))} Icon={Bot} title="General-purpose agents">
        <div style={{ ...T.small, fontWeight: 600, ...fadeUp(ramp(t, within('b3', 0.05))) }}>Don't track, unprompted:</div>
        <Row p={ramp(t, within('b3', 0.2))} mark="x">
          Family-specific finance
        </Row>
        <Row p={ramp(t, within('b3', 0.36))} mark="x">
          Tax rule changes and wash-sale clearances
        </Row>
        <Row p={ramp(t, within('b3', 0.68))} mark="x">
          Heavy setup to remember your life
        </Row>
      </ToolCard>

      {/* The privacy dilemma */}
      <VCard x={M} y={612} w={1340} h={290} p={ramp(t, cue('b4') - 0.2)}>
        <div style={{ ...T.cardTitle }}>Privacy is the dilemma</div>
        <div style={{ position: 'absolute', left: 1340 / 2 - 48, top: 120 }}>
          <IconDot size={96} bg={DECK.wash}>
            <Landmark size={52} color={DECK.ink} />
          </IconDot>
          <div style={{ ...T.small, textAlign: 'center', marginTop: 8, width: 96 }}>Bank</div>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 118, display: 'flex', gap: 22, alignItems: 'center', ...fadeUp(ramp(t, within('b4', 0.3))) }}>
          <Unplug size={64} color={DECK.body} />
          <div>
            <div style={{ ...T.body }}>Not connected</div>
            <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 52, color: DECK.ink }}>useless</div>
          </div>
        </div>
        <div style={{ position: 'absolute', right: 60, top: 118, display: 'flex', gap: 22, alignItems: 'center', ...fadeUp(ramp(t, within('b4', 0.62))) }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ ...T.body }}>Connected</div>
            <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 52, color: '#a3402b' }}>dangerous</div>
          </div>
          <Plug size={64} color="#a3402b" />
        </div>
      </VCard>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3:00 The market

const PERSONAS: { label: string; Icon: typeof Users }[] = [
  { label: 'Dual-income equity couples', Icon: Users },
  { label: 'Owners and partners, income from several states', Icon: Building2 },
  { label: 'Households in transition near retirement', Icon: Hourglass },
];

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const APPOINTMENTS: { month: number; label: string }[] = [
  { month: 2.5, label: 'Tax prep' },
  { month: 5.5, label: 'Advisor' },
  { month: 8.5, label: 'Advisor' },
  { month: 10.5, label: 'Benefits' },
];

const StatCard: React.FC<{ x: number; w: number; p: number; kicker: string; value: string; note: string }> = ({ x, w, p, kicker, value, note }) => (
  <VCard x={x} y={236} w={w} h={226} p={p}>
    <div style={T.kicker}>{kicker}</div>
    <div style={{ ...T.stat, fontSize: 60, marginTop: 14, whiteSpace: 'nowrap' }}>{value}</div>
    <div style={{ ...T.small, marginTop: 14 }}>{note}</div>
  </VCard>
);

export const MarketScene: React.FC<SceneProps> = ({ t, frame }) => {
  const phase2 = ramp(t, cue('c5') - 0.4, 0.6);
  const phase1 = 1 - phase2;
  const head1 = ramp(t, cue('c1') - 0.3);
  const COLS = 20;
  const ROWS = 10;
  const beach = ramp(t, cue('c3'));
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);
  const fortunaLine = clamp01((t - cue('c7')) / Math.max(1, until('c7') - cue('c7')));
  return (
    <>
      <div style={{ opacity: phase1 }}>
        <SceneHead kicker="The market" title="About 10 million US households can pay" p={head1} />
        <VCard x={M} y={236} w={830} h={560} p={ramp(t, cue('c1'))}>
          <svg width={770} height={380} viewBox="0 0 770 380">
            {Array.from({ length: COLS * ROWS }, (_, i) => {
              const c = i % COLS;
              const r = Math.floor(i / COLS);
              const p = ramp(t, cue('c1') + 0.2 + (c + r) * 0.04, 0.4);
              const isBeach = i === COLS * ROWS - 1;
              return (
                <circle
                  key={i}
                  cx={22 + c * 38.5}
                  cy={22 + r * 37}
                  r={13 * p}
                  fill={isBeach && beach > 0 ? DECK.gold : DECK.ink}
                  opacity={beach > 0 && !isBeach ? 1 - 0.65 * beach : 1}
                />
              );
            })}
            {beach > 0 && <circle cx={22 + 19 * 38.5} cy={22 + 9 * 37} r={20 + 6 * pulse} fill="none" stroke={DECK.gold} strokeWidth={3} opacity={beach} />}
          </svg>
          <div style={{ ...T.small, marginTop: 18 }}>
            Each dot: 50,000 US households with $1 million or more to invest, or $400,000 or more in income.
          </div>
          <div style={{ ...T.small, marginTop: 10, color: DECK.ink, fontWeight: 600, opacity: beach }}>
            The beachhead, 12,500 households, is a quarter of the gold dot.
          </div>
        </VCard>
        <StatCard x={960} w={440} p={ramp(t, cue('c2'))} kicker="Market" value="$12B a year" note="$100 a month × 10 million households" />
        <StatCard x={1440} w={RIGHT - 1440} p={ramp(t, cue('c4'))} kicker="Beachhead" value="$15M ARR" note="12,500 households × $1,200 a year" />
        <div style={{ position: 'absolute', left: 960, top: 490, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {PERSONAS.map(({ label, Icon }, i) => (
            <VCard key={label} x={0} y={i * 86} w={500} h={72} p={ramp(t, within('c3', 0.3 + i * 0.2))} style={{ position: 'absolute', padding: '0 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <Icon size={30} color={DECK.ink} />
              <div style={{ ...T.small, fontSize: 23, fontWeight: 500, color: DECK.ink }}>{label}</div>
            </VCard>
          ))}
        </div>
      </div>

      <div style={{ opacity: phase2 }}>
        <SceneHead kicker="Why they pay" title="One specialist, watching all year" p={phase2} />
        {/* Between a budget app and a family office */}
        <Abs x={M} y={240} w={RIGHT - M} h={150} style={fadeUp(ramp(t, cue('c5')))}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 54, height: 16, borderRadius: 8, background: DECK.wash }} />
          <div style={{ position: 'absolute', left: '30%', width: '40%', top: 44, height: 36, borderRadius: 18, background: '#f4e7c6', border: `2px solid ${DECK.gold}` }} />
          <div style={{ position: 'absolute', left: '50%', top: 22, transform: 'translateX(-50%)' }}>
            <CompassMark size={80} />
          </div>
          <div style={{ position: 'absolute', left: 0, top: 0, ...T.small, fontWeight: 600 }}>Budget app</div>
          <div style={{ position: 'absolute', right: 0, top: 0, ...T.small, fontWeight: 600 }}>Full family office</div>
          <div style={{ position: 'absolute', left: '30%', width: '20%', top: 100, ...T.small, color: DECK.ink }}>Complex enough to lose money quietly</div>
          <div style={{ position: 'absolute', left: '50%', width: '20%', top: 100, ...T.small, color: DECK.ink, textAlign: 'right' }}>Not rich enough for a family office</div>
        </Abs>
        {/* What they already pay for */}
        <Abs x={M} y={436} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{ ...T.body, ...fadeUp(ramp(t, cue('c6'))) }}>They already pay for</div>
          {[
            ['Advice', Users],
            ['Software', Search],
            ['Tax preparation', Receipt],
          ].map(([label, Icon], i) => {
            const I = Icon as typeof Users;
            return (
              <Chip key={label as string} p={ramp(t, within('c6', 0.25 + i * 0.18))}>
                <I size={26} color={DECK.ink} />
                {label as string}
              </Chip>
            );
          })}
        </Abs>
        <Abs x={1150} y={436} style={{ opacity: ramp(t, within('c8', 0.35)) }}>
          <Chip p={ramp(t, within('c8', 0.35))} tone="gold">
            <Coins size={26} color={DECK.ink} />
            Flat monthly fee, not a % of assets
          </Chip>
        </Abs>
        {/* A year of appointments, and Fortuna in between */}
        <VCard x={M} y={530} w={1340} h={372} p={ramp(t, cue('c7') - 0.2)}>
          <div style={T.cardTitle}>The whole picture, all year, between appointments</div>
          <svg width={1280} height={250} viewBox="0 0 1280 250" style={{ position: 'absolute', left: 30, top: 96 }}>
            <line x1={20} y1={180} x2={1260} y2={180} stroke={DECK.border} strokeWidth={3} />
            {MONTHS.map((m, i) => (
              <text key={i} x={20 + i * 103 + 51} y={225} textAnchor="middle" fontFamily="Inter" fontSize={22} fill={DECK.body}>
                {m}
              </text>
            ))}
            {APPOINTMENTS.map(({ month, label }, i) => {
              const x = 20 + month * 103;
              return (
                <g key={i}>
                  <line x1={x} y1={120} x2={x} y2={180} stroke={DECK.body} strokeWidth={3} />
                  <circle cx={x} cy={118} r={9} fill={DECK.body} />
                  <text x={x} y={100} textAnchor="middle" fontFamily="Inter" fontSize={21} fill={DECK.body}>
                    {label}
                  </text>
                </g>
              );
            })}
            <line x1={20} y1={160} x2={20 + 1240 * fortunaLine} y2={160} stroke={DECK.gold} strokeWidth={8} strokeLinecap="round" />
            <text x={20} y={40} fontFamily="Inter" fontWeight={700} fontSize={24} fill={DECK.gold} opacity={fortunaLine > 0 ? 1 : 0}>
              Fortuna: watching every week
            </text>
          </svg>
        </VCard>
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// 4:00 How it works

const VIDEO_GUARDS = ['No bank credentials for the first check', 'Every claim cites its rule', 'You approve every proposal', 'Every decision journaled', 'Never moves money'];
const ARCH_SCALE = 0.76;

export const ArchitectureScene: React.FC<SceneProps> = ({ t }) => {
  const head = ramp(t, cue('d1') - 0.3);
  const shownAt: Record<ArchPart, number> = {
    fortuna: cue('d1') + 0.2,
    step0: cue('d1') + 0.5,
    step1: cue('d1') + 0.7,
    step2: cue('d1') + 0.9,
    step3: cue('d1') + 1.1,
    ledger: cue('d1') + 0.8,
    knowledge: cue('d1') + 1.1,
    context: cue('d1') + 1.4,
    assistant: within('d4', 0.25),
    talk: within('d4', 0.45),
    family: within('d4', 0.35),
    runtime: cue('d5'),
    rail: Infinity,
    guard0: Infinity,
    guard1: Infinity,
    guard2: Infinity,
    guard3: Infinity,
    guard4: Infinity,
  };
  const glowSpan: Partial<Record<ArchPart, [number, number]>> = {
    ledger: [cue('d2'), until('d2')],
    knowledge: [cue('d3'), until('d3')],
    context: [cue('d4'), until('d4')],
    assistant: [within('d4', 0.25), until('d4')],
    runtime: [cue('d5'), until('d5')],
  };
  const reveal = (part: ArchPart) => ramp(t, shownAt[part], 0.5);
  const glow = (part: ArchPart) => {
    const span = glowSpan[part];
    return span ? held(t, span[0], span[1], 0.4) : 0;
  };
  const guardAt = [cue('d6'), within('d3', 0.6), cue('d7'), within('d7', 0.55), cue('d8')];
  return (
    <>
      <SceneHead kicker="How it works" title="Three open layers you can inspect" p={head} />
      <div style={{ position: 'absolute', left: M, top: 232, width: ARCH_SIZE.w, height: ARCH_SIZE.h, transform: `scale(${ARCH_SCALE})`, transformOrigin: '0 0' }}>
        <ArchitectureDiagram rail={false} reveal={reveal} glow={glow} />
      </div>
      <VCard x={1468} y={232} w={RIGHT - 1468} h={392} p={ramp(t, Math.min(...guardAt) - 0.3)} style={{ padding: '24px 24px' }}>
        <div style={{ ...T.cardTitle, fontSize: 30 }}>Guardrails</div>
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {VIDEO_GUARDS.map((text, i) => (
            <div key={text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', ...fadeUp(ramp(t, guardAt[i]), 10) }}>
              <IconDot size={28} bg={DECK.gold}>
                <Check size={18} color="#fff" strokeWidth={3} />
              </IconDot>
              <div style={{ ...T.small, fontSize: 22, color: i === 4 ? DECK.ink : DECK.body, fontWeight: i === 4 ? 700 : 400 }}>{text}</div>
            </div>
          ))}
        </div>
      </VCard>
      {/* "It never moves money", stamped beside the headline */}
      <Abs
        x={1180}
        y={140}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 999,
          background: '#a3402b',
          color: '#fff',
          fontFamily: DECK.sans,
          fontWeight: 700,
          fontSize: 26,
          opacity: held(t, cue('d8'), until('d8') + 0.6, 0.3),
          transform: `translateY(-50%) scale(${0.9 + 0.1 * ramp(t, cue('d8'), 0.3)})`,
        }}
      >
        <Lock size={26} color="#fff" /> It never moves money
      </Abs>
    </>
  );
};

// ---------------------------------------------------------------------------
// 5:00 Go to market and roadmap

const MILESTONES = ['Prototype live now', 'Private beta: three personas', 'Hosted Fortuna', 'US families in the UAE, and beyond'];
/** The roadmap line's ends, inset so the first and last labels stay on screen and clear of the camera. */
const ROAD_L = 150;
const ROAD_R = 1190;

const Arrow: React.FC<{ x: number; y: number; p: number }> = ({ x, y, p }) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={44} height={30}>
    <line x1={2} y1={15} x2={30} y2={15} stroke={DECK.gold} strokeWidth={5} strokeLinecap="round" />
    <polygon points="42,15 26,4 26,26" fill={DECK.gold} />
  </svg>
);

export const GtmScene: React.FC<SceneProps> = ({ t }) => {
  const head = ramp(t, cue('e1') - 0.3);
  const road = clamp01((t - cue('e4')) / Math.max(1, until('e4') - cue('e4') - 1));
  return (
    <>
      <SceneHead kicker="Go to market" title="Start free, then watch all year" p={head} />

      <VCard x={M} y={236} w={520} h={424} p={ramp(t, cue('e1'))}>
        <div style={T.kicker}>Step 1 · free</div>
        <div style={{ ...T.cardTitle, marginTop: 8 }}>A minimal skill</div>
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Row p={ramp(t, within('e1', 0.2))} mark="ok">
            Installs in the agent you already use
          </Row>
          <Row p={ramp(t, within('e1', 0.5))} mark="ok">
            A prior-year and benefits check, run yourself
          </Row>
          <Row p={ramp(t, within('e1', 0.75))} mark="ok">
            Redacted forms, no bank connection
          </Row>
        </div>
      </VCard>
      <Arrow x={M + 528} y={432} p={ramp(t, cue('e2') - 0.3)} />
      <VCard x={M + 580} y={236} w={520} h={424} p={ramp(t, cue('e2'))}>
        <div style={T.kicker}>The first check</div>
        <div style={{ ...T.cardTitle, marginTop: 8 }}>Quiet losses, in your own numbers</div>
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {['Employer match left behind', 'Credits not claimed', 'Losses not harvested'].map((label, i) => (
            <div key={label} style={{ display: 'flex', gap: 14, alignItems: 'center', ...fadeUp(ramp(t, within('e2', 0.25 + i * 0.2)), 10) }}>
              <FileText size={28} color={DECK.gold} />
              <div style={{ ...T.body, fontSize: 26 }}>{label}</div>
            </div>
          ))}
        </div>
      </VCard>
      <Arrow x={M + 1108} y={432} p={ramp(t, cue('e3') - 0.3)} />
      <VCard x={M + 1160} y={236} w={RIGHT - M - 1160} h={190} p={ramp(t, within('e3', 0.1))}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Cloud size={34} color={DECK.ink} />
          <div style={T.cardTitle}>Hosted Fortuna</div>
        </div>
        <div style={{ ...T.body, fontSize: 25, marginTop: 10 }}>Watching all year: continuous tracking of the family's financial health</div>
      </VCard>
      <VCard x={M + 1160} y={444} w={RIGHT - M - 1160} h={190} p={ramp(t, within('e3', 0.6))}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Server size={34} color={DECK.ink} />
          <div style={T.cardTitle}>Private deployment</div>
        </div>
        <div style={{ ...T.body, fontSize: 25, marginTop: 10 }}>The open-source version, when privacy is paramount</div>
      </VCard>

      {/* Roadmap */}
      <Abs x={M} y={694} w={1340} h={220} style={{ opacity: ramp(t, cue('e4') - 0.3) }}>
        <div style={T.kicker}>Roadmap</div>
        <div style={{ position: 'absolute', left: ROAD_L, width: ROAD_R - ROAD_L, top: 82, height: 8, borderRadius: 4, background: DECK.wash }} />
        <div style={{ position: 'absolute', left: ROAD_L, width: (ROAD_R - ROAD_L) * road, top: 82, height: 8, borderRadius: 4, background: DECK.gold }} />
        {MILESTONES.map((label, i) => {
          const x = ROAD_L + (i * (ROAD_R - ROAD_L)) / (MILESTONES.length - 1);
          const p = ramp(t, within('e4', i * 0.22));
          return (
            <div key={label} style={{ position: 'absolute', left: x, top: 62, transform: 'translateX(-50%)', width: 270, textAlign: 'center', opacity: p }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  margin: '0 auto',
                  borderRadius: 24,
                  background: i === 0 ? DECK.ink : DECK.card,
                  border: `4px solid ${i === 0 ? DECK.ink : DECK.gold}`,
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ ...T.body, fontSize: 25, marginTop: 14, color: DECK.ink, fontWeight: i === 0 ? 700 : 500 }}>{label}</div>
            </div>
          );
        })}
      </Abs>
    </>
  );
};

// ---------------------------------------------------------------------------
// 5:40 Team and close

const CREDENTIALS: { text: string; Icon: typeof Users; share: number }[] = [
  { text: 'PhD in computer science', Icon: GraduationCap, share: 0.1 },
  { text: 'Formerly Microsoft Azure, Amazon and AWS: engineer and product manager', Icon: Briefcase, share: 0.3 },
  { text: 'MBA, University of Washington Foster School of Business', Icon: GraduationCap, share: 0.78 },
];

export const TeamScene: React.FC<SceneProps> = ({ t }) => {
  const head = ramp(t, cue('f1') - 0.3);
  const close = ramp(t, cue('f3') - 0.2, 0.7);
  return (
    <>
      <div style={{ opacity: 1 - close }}>
        <SceneHead kicker="Team" title="Zhen Li, founder of Berth" p={head} />
        {CREDENTIALS.map(({ text, Icon, share }, i) => (
          <VCard key={text} x={M} y={250 + i * 116} w={1300} h={96} p={ramp(t, within('f1', share))} style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px' }}>
            <IconDot size={52}>
              <Icon size={28} color="#f6f1e4" />
            </IconDot>
            <div style={{ ...T.body, fontSize: 30, color: DECK.ink }}>{text}</div>
          </VCard>
        ))}
        <Abs x={M} y={620} style={fadeUp(ramp(t, cue('f2')))}>
          <Chip p={1} tone="gold" style={{ fontSize: 30, padding: '16px 28px' }}>
            <CompassMark size={40} />
            Lives with Fortuna every day
          </Chip>
        </Abs>
      </div>

      <div style={{ position: 'absolute', inset: 0, opacity: close }}>
        <div style={{ position: 'absolute', left: M, top: 210, width: 1340 }}>
          <BerthWordmark height={44} style={{ color: DECK.ink }} />
          <div style={{ marginTop: 50 }}>
            <FortunaLockup size={96} />
          </div>
          <div style={{ fontFamily: DECK.serif, fontWeight: 600, fontSize: 60, lineHeight: 1.2, color: DECK.ink, marginTop: 50, ...fadeUp(ramp(t, cue('f3') + 0.4)) }}>
            The specialist your family office would hire, inside the assistant you already trust.
          </div>
          <div style={{ ...T.body, fontSize: 32, marginTop: 40, ...fadeUp(ramp(t, cue('f3') + 1.2)) }}>berth-fortuna.vercel.app</div>
        </div>
      </div>
    </>
  );
};
