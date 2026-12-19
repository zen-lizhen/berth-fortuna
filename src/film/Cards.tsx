/** Full-frame cards: the opening disclaimer, the house rules and the end card. */
import React from 'react';
import { DISCLAIMER, HOUSE_RULES } from './script';
import { FONT, ease, ramp, type Orientation } from './theme';
import { CompassMark, FortunaLockup } from '../brand/Marks';

const GOLD = '#d4ae68';
const SOFT = '#c9c2ad';

export const Card: React.FC<{ variant: 'disclaimer' | 'rules' | 'end'; age: number; orientation: Orientation; standalone?: boolean }> = ({
  variant,
  age,
  orientation,
  standalone,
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
    background: 'radial-gradient(ellipse at 50% 40%, #27452f 0%, #14261c 72%)',
    color: '#f7f2e6',
  };

  if (variant === 'disclaimer') {
    return (
      <div style={wrap}>
        <div style={{ opacity: shown, transform: `translateY(${(1 - shown) * 12}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 28, fontWeight: 600, letterSpacing: 5, color: GOLD, marginBottom: 30 }}>
            <CompassMark size={54} tone="dark" />
            FORTUNA · BY BERTH
          </div>
          <div style={{ fontSize: portrait ? 50 : 52, lineHeight: 1.3, fontWeight: 500 }}>{DISCLAIMER}</div>
        </div>
      </div>
    );
  }

  if (variant === 'rules') {
    return (
      <div style={{ ...wrap, alignItems: 'stretch', textAlign: 'left' }}>
        <div style={{ fontSize: portrait ? 54 : 56, fontWeight: 600, marginBottom: 40, opacity: shown, fontFamily: 'Newsreader, Georgia, serif' }}>Fortuna's house rules</div>
        {HOUSE_RULES.map((rule, i) => {
          const a = ease(ramp(age, 14 + i * 18, 12));
          return (
            <div key={i} style={{ display: 'flex', gap: 24, fontSize: portrait ? 38 : 36, lineHeight: 1.3, marginBottom: 22, opacity: a, transform: `translateX(${(1 - a) * -20}px)` }}>
              <span style={{ color: GOLD, fontWeight: 700, minWidth: 36 }}>{i + 1}</span>
              <span>{rule}</span>
            </div>
          );
        })}
      </div>
    );
  }

  // On the site the end card sits high, leaving room for the page's "Watch the full film" button;
  // in a rendered video it is centred.
  return (
    <div style={standalone ? wrap : { ...wrap, justifyContent: 'flex-start', paddingTop: portrait ? '30%' : '15%' }}>
      <div style={{ opacity: shown, transform: `scale(${0.96 + 0.04 * shown})` }}>
        <FortunaLockup size={portrait ? 190 : 170} tone="dark" stacked />
        <div style={{ fontSize: portrait ? 44 : 46, marginTop: 34, color: '#ece6d8' }}>Fortuna does the groundwork. You make the call.</div>
        <div style={{ fontSize: portrait ? 28 : 26, marginTop: 44, color: SOFT, opacity: ramp(age, 20, 15) }}>
          A specialist agent for household money · fictional family, made-up records
        </div>
        <div style={{ fontSize: portrait ? 28 : 26, marginTop: 10, color: GOLD, opacity: ramp(age, 26, 15) }}>
          berth-fortuna.vercel.app · github.com/zen-lizhen/berth-fortuna
        </div>
      </div>
    </div>
  );
};
