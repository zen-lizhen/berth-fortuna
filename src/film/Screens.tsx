/**
 * What the family sees: their assistant (in one of three made-up designs) with
 * Fortuna, Berth's agent, working inside it; Fortuna's work log; and the cards
 * that slide up when it writes something. The assistant keeps its own look;
 * only Fortuna wears Berth's colours. No design copies a real product.
 */
import React from 'react';
import { Mic, Paperclip, Send } from 'lucide-react';
import type { LogLine, Speaker } from './script';
import { C, FONT, MONO, VERB_COLOURS, ease, ramp, type Box, type SkinId } from './theme';
import { AGENT_THINKING_FRAMES, MEMORY_LINE_FRAMES, SEND_PRESS_BEFORE_END } from './timeline';
import { CompassMark } from '../brand/Marks';

const NAMES: Record<Speaker, string> = { maya: 'Maya', devon: 'Devon', fortuna: 'Fortuna' };

export interface ShownMessage {
  id: string;
  speaker: Speaker;
  text: string;
  /** Frames since the message started. */
  age: number;
}

// ---------------------------------------------------------------------------
// The assistant

const SKIN_STYLE: Record<
  SkinId,
  { bg: string; userBg: string; userInk: string; agentBg: string; agentInk: string; agentBorder: string; radius: number }
> = {
  phone: { bg: '#f8fafc', userBg: '#1e293b', userInk: '#ffffff', agentBg: '#ffffff', agentInk: C.ink, agentBorder: '#e2e8f0', radius: 26 },
  laptop: { bg: '#ffffff', userBg: '#e0e7ff', userInk: C.ink, agentBg: '#ffffff', agentInk: C.ink, agentBorder: 'transparent', radius: 14 },
  thread: { bg: '#eef2f7', userBg: '#4f46e5', userInk: '#ffffff', agentBg: '#ffffff', agentInk: C.ink, agentBorder: 'transparent', radius: 22 },
};

export const Assistant: React.FC<{
  skin: SkinId;
  box: Box;
  font: number;
  messages: ShownMessage[];
  listening: boolean;
  frame: number;
  clock: string;
  /** Pixels at the bottom covered by a card: the messages move up above it. */
  lift?: number;
}> = ({ skin, box, font, messages, listening, frame, clock, lift = 0 }) => {
  const s = SKIN_STYLE[skin];
  const wide = box.w > 820;
  const chrome =
    skin === 'phone'
      ? { border: '16px solid #111827', borderRadius: 56, background: s.bg }
      : skin === 'laptop'
        ? { border: '1px solid #cbd5e1', borderRadius: 14, background: s.bg }
        : { border: '1px solid #cbd5e1', borderRadius: 28, background: s.bg };

  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: FONT,
        boxShadow: '0 18px 40px rgba(15,23,42,0.16)',
        ...chrome,
      }}
    >
      <SkinHeader skin={skin} clock={clock} />
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {skin === 'laptop' && wide && <LaptopSidebar />}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            overflow: 'hidden',
            padding: skin === 'laptop' ? `20px 28px ${8 + lift}px` : `16px 22px ${8 + lift}px`,
            gap: 18,
          }}
        >
          {skin === 'thread' && (
            <div style={{ alignSelf: 'center', fontSize: font * 0.55, color: C.quiet, background: '#e2e8f0', borderRadius: 999, padding: '4px 14px' }}>
              Household chat
            </div>
          )}
          {messages.map((m) => (
            <Message key={m.id} m={m} skin={skin} font={font} />
          ))}
        </div>
      </div>
      <InputBar skin={skin} font={font} listening={listening} frame={frame} />
    </div>
  );
};

const SkinHeader: React.FC<{ skin: SkinId; clock: string }> = ({ skin, clock }) => {
  if (skin === 'phone') {
    return (
      <div style={{ borderBottom: '1px solid #e2e8f0', background: '#ffffff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 26px 2px', fontSize: 18, fontWeight: 600, color: C.ink }}>
          <span>{clock}</span>
          <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={{ width: 22, height: 11, borderRadius: 3, border: `2px solid ${C.ink}` }} />
          </span>
        </div>
        <div style={{ textAlign: 'center', padding: '6px 0 12px', fontSize: 22, fontWeight: 700, color: C.ink }}>Assistant</div>
      </div>
    );
  }
  if (skin === 'laptop') {
    return (
      <div style={{ height: 50, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', background: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
        <span style={{ fontSize: 19, fontWeight: 600, color: C.inkSoft }}>Assistant · Patel household</span>
        <span style={{ display: 'flex', gap: 14 }}>
          <span style={{ width: 14, height: 2, background: C.quiet, marginTop: 8 }} />
          <span style={{ width: 13, height: 13, border: `2px solid ${C.quiet}` }} />
        </span>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', background: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
      <span style={{ fontSize: 26, color: C.quiet }}>‹</span>
      <span style={{ width: 44, height: 44, borderRadius: 22, background: '#4f46e5', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20 }}>
        A
      </span>
      <span>
        <div style={{ fontSize: 21, fontWeight: 700, color: C.ink }}>Assistant</div>
        <div style={{ fontSize: 15, color: C.quiet }}>Maya, Devon</div>
      </span>
    </div>
  );
};

const LaptopSidebar = () => (
  <div style={{ width: 200, borderRight: '1px solid #e2e8f0', background: '#f8fafc', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
    <div style={{ fontSize: 15, fontWeight: 600, color: C.quiet, textTransform: 'uppercase', letterSpacing: 1 }}>Today</div>
    <div style={{ fontSize: 17, color: C.ink, background: '#e2e8f0', borderRadius: 8, padding: '6px 10px' }}>Household money</div>
    <div style={{ height: 12, width: '70%', background: '#e2e8f0', borderRadius: 6 }} />
    <div style={{ height: 12, width: '55%', background: '#e2e8f0', borderRadius: 6 }} />
  </div>
);

const Message: React.FC<{ m: ShownMessage; skin: SkinId; font: number }> = ({ m, skin, font }) => {
  const s = SKIN_STYLE[skin];
  const shown = ease(ramp(m.age, 0, 9));
  const agent = m.speaker === 'fortuna';
  const thinking = agent && m.age < AGENT_THINKING_FRAMES;
  const label = agent ? null : (
    <div style={{ fontSize: font * 0.55, color: C.quiet, fontWeight: 600, textAlign: 'right', marginBottom: 4 }}>{NAMES[m.speaker]}</div>
  );
  return (
    <div style={{ opacity: shown, transform: `translateY(${(1 - shown) * 18}px)`, display: 'flex', flexDirection: 'column', alignItems: agent ? 'flex-start' : 'flex-end' }}>
      {agent ? <FortunaChip font={font} /> : label}
      <div
        style={{
          maxWidth: agent ? '96%' : '84%',
          background: agent ? s.agentBg : s.userBg,
          color: agent ? s.agentInk : s.userInk,
          border: agent ? `1px solid ${s.agentBorder}` : 'none',
          borderLeft: agent && skin === 'laptop' ? `5px solid ${C.forest}` : undefined,
          borderRadius: s.radius,
          padding: agent && skin === 'laptop' ? '4px 0 4px 18px' : '12px 20px',
          fontSize: font,
          lineHeight: 1.32,
          boxShadow: agent && skin !== 'laptop' ? '0 2px 6px rgba(15,23,42,0.06)' : 'none',
        }}
      >
        {thinking ? <Dots age={m.age} font={font} /> : m.text}
      </div>
    </div>
  );
};

const FortunaChip: React.FC<{ font: number }> = ({ font }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      fontSize: font * 0.55,
      fontWeight: 700,
      color: C.forest,
      background: C.forestSoft,
      borderRadius: 999,
      padding: '3px 13px 3px 5px',
      marginBottom: 6,
    }}
  >
    <CompassMark size={font * 0.95} />
    Fortuna
    <span style={{ fontWeight: 500, color: C.quiet }}>by Berth</span>
  </div>
);

const Dots: React.FC<{ age: number; font: number }> = ({ age, font }) => (
  <span style={{ display: 'inline-flex', gap: 8, padding: '6px 2px' }}>
    {[0, 1, 2].map((i) => (
      <span key={i} style={{ width: font * 0.35, height: font * 0.35, borderRadius: 99, background: C.quiet, opacity: 0.35 + 0.65 * Math.abs(Math.sin(age / 4 + i)) }} />
    ))}
  </span>
);

const InputBar: React.FC<{ skin: SkinId; font: number; listening: boolean; frame: number }> = ({ skin, font, listening, frame }) => (
  <div style={{ padding: '10px 18px 16px', background: skin === 'phone' ? '#ffffff' : 'transparent', borderTop: '1px solid #e2e8f0' }}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        border: `2px solid ${listening ? C.assistant : '#e2e8f0'}`,
        borderRadius: 999,
        padding: '10px 18px',
        background: '#ffffff',
        fontSize: font * 0.66,
        color: listening ? C.assistant : C.quiet,
      }}
    >
      <Mic size={font * 0.8} color={listening ? C.assistant : C.quiet} style={{ opacity: listening ? 0.6 + 0.4 * Math.abs(Math.sin(frame / 5)) : 1 }} />
      {listening ? 'Listening…' : 'Ask about your household money'}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// The work log

export interface ShownLogLine extends LogLine {
  key: string;
  age: number;
}

export const WorkLog: React.FC<{ box: Box; font: number; lines: ShownLogLine[]; title: string; dark?: boolean; frame: number }> = ({
  box,
  font,
  lines,
  title,
  frame,
}) => {
  const active = lines.some((l) => l.age < 20);
  return (
    <div
      style={{
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        boxSizing: 'border-box',
        background: 'rgba(22,41,31,0.96)',
        borderRadius: 22,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 18px 40px rgba(12,24,17,0.35)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: `${font * 0.8}px ${font}px`, borderBottom: '1px solid #2b4536', fontFamily: FONT }}>
        <CompassMark size={font * 1.35} tone="dark" />
        <span style={{ color: '#f7f2e6', fontWeight: 700, fontSize: font * 0.95 }}>Fortuna</span>
        <span style={{ color: C.logQuiet, fontSize: font * 0.85 }}>{title}</span>
        <span
          style={{
            marginLeft: 'auto',
            width: font * 0.45,
            height: font * 0.45,
            borderRadius: 99,
            background: active ? '#d4ae68' : '#3b5446',
            boxShadow: active ? `0 0 ${6 + 6 * Math.abs(Math.sin(frame / 6))}px #d4ae68` : 'none',
          }}
        />
      </div>
      {/* Lines start at the top; once they overflow, the newest stay in view. */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', overflow: 'hidden', padding: `${font * 0.6}px ${font * 0.9}px` }}>
        <div style={{ marginBottom: 'auto', display: 'flex', flexDirection: 'column', gap: font * 0.55 }}>
          {lines.length === 0 && <div style={{ color: C.logQuiet, fontFamily: FONT, fontSize: font }}>Idle. Listening for the family.</div>}
          {lines.map((l) => (
            <LogRow key={l.key} line={l} font={font} />
          ))}
        </div>
      </div>
    </div>
  );
};

const LogRow: React.FC<{ line: ShownLogLine; font: number }> = ({ line, font }) => {
  const shown = ease(ramp(line.age, 0, 7));
  const conflict = line.tone === 'conflict';
  const highlight = conflict || line.emphasis;
  const flash = conflict ? 0.5 + 0.5 * Math.abs(Math.cos(line.age / 6)) : 1;
  const tick = line.tone === 'ok';
  return (
    <div
      style={{
        opacity: shown,
        transform: `translateX(${(1 - shown) * -16}px) scale(${line.emphasis ? 1 + 0.03 * ease(ramp(line.age, 6, 20)) : 1})`,
        transformOrigin: 'left center',
        borderRadius: 10,
        padding: highlight ? `${font * 0.35}px ${font * 0.5}px` : 0,
        background: conflict ? `rgba(242,166,94,${0.18 * flash})` : line.emphasis ? 'rgba(212,174,104,0.14)' : 'transparent',
        borderLeft: highlight ? `4px solid ${conflict ? '#f2a65e' : '#d4ae68'}` : '4px solid transparent',
        fontFamily: MONO,
      }}
    >
      <div style={{ fontSize: font * 0.78, color: C.logQuiet, display: 'flex', gap: 12 }}>
        <span>{line.t}</span>
        <span style={{ color: VERB_COLOURS[line.verb] ?? '#cbd5e1', fontWeight: 700 }}>{line.verb}</span>
      </div>
      <div style={{ fontSize: font, lineHeight: 1.35, color: conflict ? '#fbd6ad' : tick ? '#c6e6cf' : C.logText, fontFamily: FONT }}>{line.text}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Cards that slide up: household memory, trade list, brief

export const MemoryCard: React.FC<{ box: Box; font: number; heading: string; lines: string[]; age: number; out: number }> = ({
  box,
  font,
  heading,
  lines,
  age,
  out,
}) => {
  const shown = ease(ramp(age, 0, 12)) * (1 - out);
  return (
    <Overlay box={box} shown={shown}>
      <div style={{ borderLeft: `10px solid ${C.gold}`, padding: `${font * 0.8}px ${font}px`, fontFamily: FONT }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: font * 0.5 }}>
          <span style={{ fontSize: font * 0.7, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: C.forest }}>Household memory</span>
          <span style={{ fontSize: font * 0.62, color: C.green, fontWeight: 600, opacity: ramp(age, 10 + lines.length * MEMORY_LINE_FRAMES, 10) }}>✓ written</span>
        </div>
        <div style={{ fontSize: font * 0.82, fontWeight: 700, color: C.ink, fontFamily: MONO, marginBottom: font * 0.4 }}>{heading}</div>
        {lines.map((l, i) => {
          const a = ramp(age, 10 + i * MEMORY_LINE_FRAMES, 8);
          return (
            <div key={i} style={{ fontSize: font * 0.82, lineHeight: 1.35, color: C.inkSoft, opacity: a, transform: `translateY(${(1 - a) * 6}px)` }}>
              {l}
            </div>
          );
        })}
      </div>
    </Overlay>
  );
};

export const DocCard: React.FC<{
  box: Box;
  font: number;
  variant: 'trades' | 'brief' | 'email';
  heading: string;
  lines: string[];
  age: number;
  dur: number;
  out: number;
}> = ({ box, font, variant, heading, lines, age, dur, out }) => {
  const shown = ease(ramp(age, 0, 12)) * (1 - out);
  if (variant === 'email') return <EmailCard box={box} font={font} heading={heading} lines={lines} age={age} dur={dur} shown={shown} />;
  const isSection = (l: string) => l === 'Decided this week' || l === 'Questions for you';
  return (
    <Overlay box={box} shown={shown} paper>
      <div style={{ padding: `${font * 0.8}px ${font}px`, fontFamily: FONT }}>
        <div style={{ fontSize: font * 0.72, fontWeight: 800, letterSpacing: 1, color: variant === 'trades' ? C.forest : C.ink, marginBottom: font * 0.45 }}>
          {heading}
        </div>
        {lines.map((l, i) => {
          const a = ramp(age, 8 + i * 9, 8);
          const section = isSection(l);
          const last = variant === 'brief' && i === lines.length - 1;
          return (
            <div
              key={i}
              style={{
                fontSize: font * (section ? 0.72 : 0.74),
                fontWeight: section ? 700 : 400,
                marginTop: section ? font * 0.4 : 0,
                lineHeight: 1.35,
                color: last ? C.amber : section ? C.ink : C.inkSoft,
                opacity: a,
              }}
            >
              {l}
            </div>
          );
        })}
      </div>
    </Overlay>
  );
};

/**
 * A draft email Fortuna wrote and Maya sends. Lines: "To: …", "Subject: …",
 * "Attached: …", then the body. Near the end Maya presses Send; Fortuna never does.
 */
const EmailCard: React.FC<{ box: Box; font: number; heading: string; lines: string[]; age: number; dur: number; shown: number }> = ({
  box,
  font,
  heading,
  lines,
  age,
  dur,
  shown,
}) => {
  const fields = lines.filter((l) => /^(To|Subject|Attached): /.test(l));
  const body = lines.filter((l) => !fields.includes(l));
  const pressAt = dur - SEND_PRESS_BEFORE_END;
  const press = ramp(age, pressAt, 6);
  const sent = age >= pressAt + 10;
  const f = font * 0.74;
  return (
    <Overlay box={box} shown={shown}>
      <div style={{ fontFamily: FONT }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: `${font * 0.5}px ${font}px`, background: C.forestSoft }}>
          <span style={{ fontSize: font * 0.62, fontWeight: 800, letterSpacing: 1.2, color: C.forest }}>{heading}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: font * 0.56, color: C.quiet }}>
            <CompassMark size={font * 0.8} /> Drafted by Fortuna
          </span>
        </div>
        <div style={{ padding: `${font * 0.45}px ${font}px ${font * 0.6}px` }}>
          {fields.map((l, i) => {
            const [label, ...rest] = l.split(': ');
            const value = rest.join(': ');
            const a = ramp(age, 8 + i * 9, 8);
            return (
              <div key={l} style={{ display: 'flex', gap: 14, fontSize: f, lineHeight: 1.5, borderBottom: `1px solid ${C.line}`, padding: '3px 0', opacity: a }}>
                <span style={{ width: f * 4.6, color: C.quiet, flexShrink: 0 }}>{label}</span>
                {label === 'Attached' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: C.ink, fontWeight: 600 }}>
                    <Paperclip size={f * 0.9} color={C.goldDeep} /> {value}
                  </span>
                ) : (
                  <span style={{ color: C.ink, fontWeight: label === 'Subject' ? 600 : 400 }}>{value}</span>
                )}
              </div>
            );
          })}
          <div style={{ marginTop: font * 0.4, display: 'flex', flexDirection: 'column', gap: 4 }}>
            {body.map((l, i) => (
              <div key={i} style={{ fontSize: f, lineHeight: 1.4, color: C.inkSoft, opacity: ramp(age, 8 + (fields.length + i) * 9, 8) }}>
                {l}
              </div>
            ))}
          </div>
          <div style={{ marginTop: font * 0.5, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16 }}>
            <span style={{ fontSize: font * 0.56, color: C.quiet }}>{sent ? 'Sent by Maya' : 'Only Maya can send this'}</span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                fontSize: font * 0.66,
                fontWeight: 700,
                color: '#ffffff',
                background: sent ? C.green : C.forest,
                borderRadius: 999,
                padding: `${font * 0.28}px ${font * 0.7}px`,
                transform: `scale(${1 - 0.08 * Math.sin(Math.PI * press)})`,
                boxShadow: press > 0 && !sent ? `0 0 0 ${6 * press}px rgba(195,154,85,0.45)` : 'none',
              }}
            >
              {sent ? '✓ Sent' : (
                <>
                  <Send size={font * 0.6} /> Send
                </>
              )}
            </span>
          </div>
        </div>
      </div>
    </Overlay>
  );
};

const Overlay: React.FC<{ box: Box; shown: number; paper?: boolean; children: React.ReactNode }> = ({ box, shown, paper, children }) => (
  <div
    style={{
      position: 'absolute',
      left: box.x,
      top: box.y,
      width: box.w,
      height: box.h,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        opacity: shown,
        transform: `translateY(${(1 - shown) * 60}px)`,
        background: paper ? '#fdfaf2' : '#fffdf8',
        borderRadius: 18,
        boxShadow: '0 24px 60px rgba(20,38,28,0.35)',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  </div>
);
