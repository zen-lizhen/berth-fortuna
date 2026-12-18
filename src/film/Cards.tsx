/** Full-frame cards: the opening disclaimer, the house rules and the end card. */
import React from 'react';
import { DISCLAIMER, HOUSE_RULES } from './script';
import { C, FONT, ease, ramp, type Orientation } from './theme';

export const Card: React.FC<{ variant: 'disclaimer' | 'rules' | 'end'; age: number; orientation: Orientation }> = ({
  variant,
  age,
  orientation,
}) => {
  const portrait = orientation === 'portrait';
  const shown = ease(ramp(age, 0, 14));
  const wrap: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: portrait ? '0 80px' : '0 220px',
    textAlign: 'center',
    fontFamily: FONT,
    background: 'radial-gradient(ellipse at 50% 40%, #13233b 0%, #0b1220 70%)',
    color: '#f8fafc',
  };

  if (variant === 'disclaimer') {
    return (
      <div style={wrap}>
        <div style={{ opacity: shown, transform: `translateY(${(1 - shown) * 12}px)` }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, color: '#5eead4', textTransform: 'uppercase', marginBottom: 28 }}>Groundwork</div>
          <div style={{ fontSize: portrait ? 50 : 52, lineHeight: 1.3, fontWeight: 500 }}>{DISCLAIMER}</div>
        </div>
      </div>
    );
  }

  if (variant === 'rules') {
    return (
      <div style={{ ...wrap, alignItems: 'stretch', textAlign: 'left' }}>
        <div style={{ fontSize: portrait ? 54 : 56, fontWeight: 700, marginBottom: 40, opacity: shown }}>Groundwork's house rules</div>
        {HOUSE_RULES.map((rule, i) => {
          const a = ease(ramp(age, 14 + i * 18, 12));
          return (
            <div key={i} style={{ display: 'flex', gap: 24, fontSize: portrait ? 38 : 36, lineHeight: 1.3, marginBottom: 22, opacity: a, transform: `translateX(${(1 - a) * -20}px)` }}>
              <span style={{ color: '#5eead4', fontWeight: 700, minWidth: 36 }}>{i + 1}</span>
              <span>{rule}</span>
            </div>
          );
        })}
      </div>
    );
  }

  // The end card sits high, leaving room below for the page's "Watch the full film" button.
  return (
    <div style={{ ...wrap, justifyContent: 'flex-start', paddingTop: portrait ? '30%' : '15%' }}>
      <div style={{ opacity: shown, transform: `scale(${0.96 + 0.04 * shown})` }}>
        <div style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: portrait ? 120 : 132, fontWeight: 600, letterSpacing: -2 }}>Groundwork</div>
        <div style={{ fontSize: portrait ? 46 : 50, marginTop: 18, color: '#e2e8f0' }}>It does the groundwork. You make the call.</div>
        <div style={{ fontSize: portrait ? 28 : 26, marginTop: 54, color: C.logQuiet, opacity: ramp(age, 20, 15) }}>
          A specialist agent for household money · fictional family, made-up records
        </div>
        <div style={{ fontSize: portrait ? 28 : 26, marginTop: 10, color: '#5eead4', opacity: ramp(age, 26, 15) }}>github.com/zen-lizhen/groundwork-demo</div>
      </div>
    </div>
  );
};
