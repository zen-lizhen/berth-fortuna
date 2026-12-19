/**
 * The film as one Remotion composition: for the current frame it finds the
 * shot and beat in the timeline and draws the room, the assistant, the work
 * log and any card. The same component plays in the browser and can later be
 * rendered to MP4.
 */
import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, useCurrentFrame } from 'remotion';
import { Card } from './Cards';
import { House } from './House';
import { Room, type Bubble, type RoomPerson } from './Rooms';
import { Assistant, DocCard, MemoryCard, WorkLog, type ShownLogLine, type ShownMessage } from './Screens';
import type { Cut, Person } from './script';
import { C, FONT, LAYOUTS, ease, ramp, type FilmLayout, type Orientation, type SkinId } from './theme';
import { CompassMark } from '../brand/Marks';
import { FPS, LOG_LINE_SECONDS, TIMELINES, type TimedBeat, type TimedShot } from './timeline';

export interface FilmProps extends Record<string, unknown> {
  cut: Cut;
  skin: SkinId;
  orientation: Orientation;
  /** Rendered to a video file rather than played on the site. */
  standalone?: boolean;
}

export const Film: React.FC<FilmProps> = ({ cut, skin, orientation, standalone }) => {
  const frame = useCurrentFrame();
  const timeline = TIMELINES[cut];
  const L = LAYOUTS[orientation];
  const shot = timeline.shots.find((s) => frame >= s.start && frame < s.start + s.dur) ?? timeline.shots[timeline.shots.length - 1];
  const f = frame - shot.start;
  const fade = ease(ramp(f, 0, 12));

  return (
    <AbsoluteFill style={{ background: '#14261c', fontFamily: FONT }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {shot.shot.layout === 'card' && <CardShot shot={shot} f={f} orientation={orientation} standalone={standalone} />}
        {shot.shot.layout === 'exterior' && <ExteriorShot shot={shot} f={f} L={L} orientation={orientation} />}
        {shot.shot.layout === 'split' && <SplitShot shot={shot} f={f} L={L} skin={skin} />}
      </AbsoluteFill>
      {shot.shot.layout !== 'card' && <Watermark orientation={orientation} />}
      {timeline.voiced.map((line) =>
        line.clip ? (
          // Premounting loads each clip a few seconds early; if one is still
          // loading when its line comes, the film waits for it.
          <Sequence key={line.id} from={line.start} durationInFrames={line.dur} premountFor={3 * FPS}>
            <Html5Audio src={line.clip.src} pauseWhenBuffering />
          </Sequence>
        ) : null
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------

const currentBeat = (shot: TimedShot, f: number): TimedBeat | undefined =>
  shot.beats.find((b) => f >= b.start && f < b.start + b.dur);

function logLines(shot: TimedShot, f: number): ShownLogLine[] {
  const out: ShownLogLine[] = [];
  for (const b of shot.beats) {
    if (b.beat.kind !== 'log' || f < b.start) continue;
    let t = b.start + 9;
    b.beat.lines.forEach((line, i) => {
      if (f >= t) out.push({ ...line, key: `${b.beat.id}-${i}`, age: f - t });
      t += Math.round(LOG_LINE_SECONDS * FPS) + (line.emphasis ? Math.round(1.5 * FPS) : 0);
    });
  }
  return out;
}

/**
 * How far the chat moves up while a card covers the bottom of the device, so
 * its latest messages stay in view; it eases with the card.
 */
function overlayLift(overlay: TimedBeat | undefined, f: number, L: FilmLayout): number {
  if (!overlay) return 0;
  const covered = L.device.y + L.device.h - L.overlay.y - 96;
  if (covered <= 0 || L.overlay.x >= L.device.x + L.device.w) return 0;
  const shown = ease(ramp(f, overlay.start, 12)) * (1 - ramp(f, overlay.start + overlay.dur - 8, 8));
  return Math.round(covered * shown);
}

const CardShot: React.FC<{ shot: TimedShot; f: number; orientation: Orientation; standalone?: boolean }> = ({ shot, f, orientation, standalone }) => {
  const b = shot.beats[0];
  if (b.beat.kind !== 'card') return null;
  return <Card variant={b.beat.variant} age={f - b.start} orientation={orientation} standalone={standalone} />;
};

const ExteriorShot: React.FC<{ shot: TimedShot; f: number; L: FilmLayout; orientation: Orientation }> = ({ shot, f, L, orientation }) => {
  const log = shot.beats.find((b) => b.beat.kind === 'log');
  const toastAt = log ? log.start + log.dur - Math.round(1.9 * FPS) : Infinity;
  const toast = ease(ramp(f, toastAt, 10));
  const portrait = orientation === 'portrait';
  const font = portrait ? 31 : 26;
  return (
    <AbsoluteFill>
      <House variant={shot.shot.backdrop === 'house-snow' ? 'snow' : 'dawn'} view={L.houseView} frame={f} lit={ramp(f, toastAt, 20)} />
      <StoryChip shot={shot} x={48} y={44} />
      <WorkLog box={L.exteriorLog} font={font} lines={logLines(shot, f)} title="· weekly run" frame={f} />
      {shot.shot.toast && toast > 0 && (
        <div
          style={{
            position: 'absolute',
            left: portrait ? 90 : 80,
            top: portrait ? 300 : 790,
            width: portrait ? 900 : 640,
            opacity: toast,
            transform: `translateY(${(1 - toast) * 20}px)`,
            background: 'rgba(255,255,255,0.96)',
            borderRadius: 24,
            padding: '18px 24px',
            boxShadow: '0 18px 40px rgba(12,24,17,0.45)',
            display: 'flex',
            gap: 18,
            alignItems: 'center',
          }}
        >
          <span style={{ width: 58, height: 58, borderRadius: 14, background: C.forestSoft, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CompassMark size={46} />
          </span>
          <span>
            <div style={{ fontSize: portrait ? 30 : 26, fontWeight: 700, color: C.ink }}>Fortuna · {shot.shot.toast.title}</div>
            <div style={{ fontSize: portrait ? 28 : 24, color: C.inkSoft }}>{shot.shot.toast.body}</div>
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SplitShot: React.FC<{ shot: TimedShot; f: number; L: FilmLayout; skin: SkinId }> = ({ shot, f, L, skin }) => {
  const beat = currentBeat(shot, f);
  const portrait = L.height > L.width;

  const people: RoomPerson[] = (shot.shot.cast ?? []).map((c) => {
    const entry = c.enterAt ? shot.beats.find((b) => b.beat.id === c.enterAt) : undefined;
    return { who: c.who, enter: entry ? ease(ramp(f, entry.start, 16)) : 1 };
  });

  let speaking: Person | null = null;
  let bubble: Bubble | null = null;
  let listening = false;
  if (beat && (beat.beat.kind === 'chat' || beat.beat.kind === 'say') && beat.beat.speaker !== 'fortuna') {
    const age = f - beat.start;
    const talking = age < beat.dur - 14;
    if (beat.beat.kind === 'say') {
      bubble = { who: beat.beat.speaker, text: beat.beat.text, offscreen: beat.beat.offscreen, shown: ease(ramp(age, 0, 8)) };
      if (!beat.beat.offscreen && talking) speaking = beat.beat.speaker;
    } else {
      listening = true;
      if (talking) speaking = beat.beat.speaker;
    }
  }

  const messages: ShownMessage[] = shot.beats
    .filter((b) => b.beat.kind === 'chat' && f >= b.start)
    .map((b) => {
      const chat = b.beat as Extract<TimedBeat['beat'], { kind: 'chat' }>;
      return { id: chat.id, speaker: chat.speaker, text: chat.text, age: f - b.start };
    });

  const note = beat && beat.beat.kind === 'note' ? beat : undefined;
  const overlay = beat && (beat.beat.kind === 'memory' || beat.beat.kind === 'doc') ? beat : undefined;
  const clock = (shot.shot.time ?? '').split('· ').pop()?.replace(' a.m.', '').replace(' p.m.', '') ?? '';

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: C.panel }} />
      <div style={{ position: 'absolute', left: L.stage.x, top: L.stage.y, width: L.stage.w, height: L.stage.h, overflow: 'hidden' }}>
        {shot.shot.backdrop && shot.shot.backdrop !== 'house-dawn' && shot.shot.backdrop !== 'house-snow' && (
          <Room backdrop={shot.shot.backdrop} view={L.roomView} frame={f} people={people} speaking={speaking} bubble={bubble} />
        )}
        <StoryChip shot={shot} x={32} y={30} />
        {note && note.beat.kind === 'note' && (
          <div
            style={{
              position: 'absolute',
              left: 32,
              right: 32,
              bottom: portrait ? 28 : 110,
              opacity: ease(ramp(f - note.start, 0, 8)),
              background: 'rgba(20,38,28,0.86)',
              color: '#f7f2e6',
              fontStyle: 'italic',
              fontSize: portrait ? 32 : 28,
              lineHeight: 1.3,
              borderRadius: 16,
              padding: '14px 22px',
              textAlign: 'center',
            }}
          >
            {note.beat.text}
          </div>
        )}
      </div>
      <Assistant
        skin={skin}
        box={L.device}
        font={L.chatFont}
        messages={messages}
        listening={listening}
        frame={f}
        clock={clock}
        lift={overlayLift(overlay, f, L)}
      />
      <WorkLog box={L.log} font={L.logFont} lines={logLines(shot, f)} title="· work log" frame={f} />
      {overlay && overlay.beat.kind === 'memory' && (
        <MemoryCard
          box={L.overlay}
          font={portrait ? 34 : 30}
          heading={overlay.beat.heading}
          lines={overlay.beat.lines}
          age={f - overlay.start}
          out={ramp(f, overlay.start + overlay.dur - 8, 8)}
        />
      )}
      {overlay && overlay.beat.kind === 'doc' && (
        <DocCard
          box={L.overlay}
          font={portrait ? 34 : 30}
          variant={overlay.beat.variant}
          heading={overlay.beat.heading}
          lines={overlay.beat.lines}
          age={f - overlay.start}
          dur={overlay.dur}
          out={ramp(f, overlay.start + overlay.dur - 8, 8)}
        />
      )}
    </AbsoluteFill>
  );
};

const StoryChip: React.FC<{ shot: TimedShot; x: number; y: number }> = ({ shot, x, y }) => {
  if (!shot.shot.time) return null;
  const scene = shot.scene;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
      <span style={{ background: 'rgba(20,38,28,0.88)', color: '#f7f2e6', borderRadius: 12, padding: '8px 16px', fontSize: 24, fontWeight: 600 }}>
        {shot.shot.time}
      </span>
      <span style={{ background: 'rgba(255,255,255,0.88)', color: C.ink, borderRadius: 12, padding: '6px 14px', fontSize: 21, fontWeight: 600 }}>
        Scene {scene.number} · {scene.title}
      </span>
    </div>
  );
};

const Watermark: React.FC<{ orientation: Orientation }> = ({ orientation }) => (
  <div
    style={{
      position: 'absolute',
      right: orientation === 'portrait' ? 40 : 46,
      bottom: orientation === 'portrait' ? 12 : 14,
      fontSize: 18,
      color: '#767a6e',
      fontWeight: 500,
      letterSpacing: 0.3,
    }}
  >
    Fictional household · not tax or investment advice
  </div>
);
