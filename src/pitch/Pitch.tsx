/**
 * The 6-minute pitch video: four minutes of narration around the 2-minute
 * demo. Scenes follow the narration's timing; the presenter's camera sits in
 * the bottom-right corner, and captions show the sentence being said.
 *
 * The presenter's clips are not part of the repository: pass `face`, the
 * folder in the render's public files that holds them (the render script's
 * `--face-dir` puts them there). Without it the corner shows a placeholder.
 */
import React from 'react';
import { AbsoluteFill, Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Video } from 'lucide-react';
import { FortunaLockup } from '../brand/Marks';
import { Film } from '../film/Film';
import { FPS } from '../film/timeline';
import { DECK } from './deck';
import { CAPTION, FACE, held, ramp } from './kit';
import {
  CLIP_START,
  DEMO_END,
  DEMO_SHOWN,
  DEMO_START,
  PITCH_SECONDS,
  SPEED,
  clipLength,
  pitchTime,
  sectionEnd,
  sectionStart,
  sentenceAt,
  type SectionId,
} from './narration';
import { RECORDING, clipSegments } from './recording';
import { ArchitectureScene, GtmScene, MarketScene, ProblemScene, TeamScene, ToolsScene, type SceneProps } from './Scenes';

export interface PitchProps {
  captions?: boolean;
  /** The folder, in the render's public files, holding the presenter's clips. Placeholder when absent. */
  face?: string;
}

const SCENES: { section: SectionId; Scene: React.FC<SceneProps> }[] = [
  { section: 'problem', Scene: ProblemScene },
  { section: 'tools', Scene: ToolsScene },
  { section: 'market', Scene: MarketScene },
  { section: 'architecture', Scene: ArchitectureScene },
  { section: 'gtm', Scene: GtmScene },
  { section: 'team', Scene: TeamScene },
];

/** The order the clips play in. */
const CLIPS: SectionId[] = ['problem', 'tools', 'meet', 'market', 'architecture', 'gtm', 'team'];
/** Frames each piece of a clip runs past a shortened pause, fading out over the next piece. */
const DISSOLVE = 4;
/** The presenter's voice, matched to the demo's voices. */
const VOICE_VOLUME = 0.9;
/** The camera stays up while "Meet Fortuna" is said over the demo's opening, then fades out. */
const MEET_END = CLIP_START.meet + clipLength('meet');

const frames = (seconds: number) => Math.round(seconds * FPS);

/** How visible the camera corner is: off during the demo, once its introduction is said. */
function cameraOpacity(t: number): number {
  if (t < MEET_END) return 1;
  if (t < DEMO_END) return 1 - ramp(t, MEET_END + 0.2, 0.5);
  return ramp(t, DEMO_END, 0.4);
}

/**
 * One section's clip, in its pieces, then its last frame held until the next
 * clip starts. `holdFrom` shows its first frame before it starts.
 */
const ClipTrack: React.FC<{ id: SectionId; folder: string; holdFrom?: number; holdUntil: number }> = ({ id, folder, holdFrom, holdUntil }) => {
  const clip = RECORDING[id];
  const src = staticFile(`${folder}/${clip.file}`);
  const segments = clipSegments(clip);
  const end = CLIP_START[id] + clipLength(id);
  return (
    <>
      {holdFrom !== undefined && holdFrom < CLIP_START[id] && (
        <Sequence from={frames(holdFrom)} durationInFrames={frames(CLIP_START[id]) - frames(holdFrom)} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={src} muted trimBefore={frames(clip.in)} style={VIDEO_STYLE} />
          </Freeze>
        </Sequence>
      )}
      {segments.map(([from, to], i) => {
        const start = frames(pitchTime(id, from));
        const last = i === segments.length - 1;
        const length = frames(pitchTime(id, to)) - start + (last ? 0 : DISSOLVE);
        return (
          <Sequence key={from} from={start} durationInFrames={length} layout="none">
            <ClipPiece src={src} from={from} length={length} fadeOut={!last} />
          </Sequence>
        );
      }).reverse()}
      {holdUntil > end && (
        <Sequence from={frames(end)} durationInFrames={frames(holdUntil) - frames(end)} layout="none">
          <Freeze frame={0}>
            <OffthreadVideo src={src} muted trimBefore={frames(clip.out - 0.08)} style={VIDEO_STYLE} />
          </Freeze>
        </Sequence>
      )}
    </>
  );
};

const VIDEO_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  objectPosition: '57% 50%',
  transform: 'scale(1.12)',
  transformOrigin: '50% 40%',
};

const ClipPiece: React.FC<{ src: string; from: number; length: number; fadeOut: boolean }> = ({ src, from, length, fadeOut }) => {
  const frame = useCurrentFrame();
  const opacity = fadeOut ? Math.min(1, (length - frame) / DISSOLVE) : 1;
  return (
    <OffthreadVideo
      src={src}
      trimBefore={frames(from)}
      playbackRate={SPEED}
      volume={VOICE_VOLUME}
      style={{ ...VIDEO_STYLE, opacity }}
    />
  );
};

const Camera: React.FC<{ face?: string; opacity: number }> = ({ face, opacity }) => (
  <div
    style={{
      position: 'absolute',
      left: FACE.x,
      top: FACE.y,
      width: FACE.w,
      height: FACE.h,
      borderRadius: FACE.radius,
      overflow: 'hidden',
      opacity,
      boxSizing: 'border-box',
      ...(face
        ? { boxShadow: '0 10px 30px rgba(20,38,28,0.25)', background: '#d9c7a6' }
        : { border: `3px dashed ${DECK.gold}`, background: 'rgba(28,73,47,0.06)' }),
    }}
  >
    {face ? (
      CLIPS.map((id, i) => {
        const next = CLIPS[i + 1];
        const holdUntil = id === 'meet' ? MEET_END + 0.8 : next ? CLIP_START[next] : PITCH_SECONDS;
        const holdFrom = id === 'market' ? DEMO_END : undefined;
        return <ClipTrack key={id} id={id} folder={face} holdFrom={holdFrom} holdUntil={holdUntil} />;
      })
    ) : (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        <Video size={56} color={DECK.gold} />
        <div style={{ fontFamily: DECK.sans, fontWeight: 600, fontSize: 24, color: DECK.body }}>Presenter camera</div>
      </div>
    )}
    {face && <div style={{ position: 'absolute', inset: 0, borderRadius: FACE.radius, border: `3px solid ${DECK.card}` }} />}
  </div>
);

const Captions: React.FC<{ t: number }> = ({ t }) => {
  const s = sentenceAt(t);
  if (!s) return null;
  const p = Math.min(ramp(t, s.start, 0.25), 1 - ramp(t, s.end - 0.35, 0.2));
  return (
    <div
      style={{
        position: 'absolute',
        left: CAPTION.x,
        bottom: 1080 - CAPTION.bottom,
        maxWidth: CAPTION.maxWidth,
        padding: '12px 22px',
        borderRadius: 16,
        background: 'rgba(28,73,47,0.92)',
        color: '#f6f1e4',
        fontFamily: DECK.sans,
        fontWeight: 500,
        fontSize: 26,
        lineHeight: 1.4,
        opacity: p,
      }}
    >
      {s.text}
    </div>
  );
};

/** The market scene fades in over the demo's last moment. */
const SCENE_FADE = 0.35;

export const Pitch: React.FC<PitchProps> = ({ captions = true, face }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const inDemo = t >= DEMO_START && t < DEMO_END;
  return (
    <AbsoluteFill style={{ background: DECK.bg }}>
      <Sequence from={frames(DEMO_START)} durationInFrames={frames(DEMO_SHOWN + SCENE_FADE)} premountFor={FPS}>
        <Film cut="demo" skin="phone" orientation="landscape" standalone />
      </Sequence>
      {SCENES.map(({ section, Scene }) => {
        const start = sectionStart(section);
        const end = section === 'team' ? PITCH_SECONDS + 1 : sectionEnd(section);
        if (t < start - 0.1 || t > end + 0.1) return null;
        const opacity = section === 'problem' ? 1 - ramp(t, end - SCENE_FADE, SCENE_FADE) : held(t, start, end, SCENE_FADE);
        return (
          <AbsoluteFill key={section} style={{ opacity, background: DECK.bg }}>
            <Scene t={t} frame={frame} />
          </AbsoluteFill>
        );
      })}
      {!inDemo && (
        <div style={{ position: 'absolute', right: 90, top: 58, opacity: t >= DEMO_END ? ramp(t, DEMO_END, SCENE_FADE) : 1 }}>
          <FortunaLockup size={46} />
        </div>
      )}
      <Camera face={face} opacity={cameraOpacity(t)} />
      {captions && <Captions t={t} />}
    </AbsoluteFill>
  );
};

export const PITCH_FRAMES = Math.round(PITCH_SECONDS * FPS);
