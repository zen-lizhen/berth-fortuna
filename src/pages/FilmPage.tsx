/**
 * The website's first screen: the full film, loaded and ready to play. The
 * 1-minute cut (?cut=short) and the 2-minute demo cut (?cut=2min) are kept at
 * hidden links, and offer the full film when they end. The numbers and the architecture are separate entries under
 * the player.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Player, type PlayerRef, type RenderPoster } from '@remotion/player';
import { ArrowRight, Boxes, Calculator, Play, RotateCcw } from 'lucide-react';
import { BerthWordmark, CompassMark } from '../brand/Marks';
import { Film, type FilmProps } from '../film/Film';
import { attachSpeech } from '../film/speech';
import { LAYOUTS, SKINS, type Orientation, type SkinId } from '../film/theme';
import { FPS, TIMELINES } from '../film/timeline';
import type { Cut } from '../film/script';
import { REPO_URL } from '../lib/model';

const minutes = (cut: Cut) => Math.max(1, Math.round(TIMELINES[cut].total / FPS / 60));

/** The full film, unless the link asks for a shorter cut. */
function chooseCut(): Cut {
  const asked = new URLSearchParams(window.location.search).get('cut');
  if (asked === 'short') return 'short';
  if (asked === '2min' || asked === 'demo') return 'demo';
  return 'full';
}

function chooseSkin(): SkinId {
  const asked = new URLSearchParams(window.location.search).get('skin');
  if (asked && (SKINS as string[]).includes(asked)) return asked as SkinId;
  return SKINS[Math.floor(Math.random() * SKINS.length)];
}

function chooseOrientation(): Orientation {
  return window.innerWidth < 760 && window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
}

export const FilmPage: React.FC = () => {
  const [skin] = useState(chooseSkin);
  const [orientation] = useState(chooseOrientation);
  const [cut, setCut] = useState<Cut>(chooseCut);
  const [firstCut] = useState(cut);
  const [ended, setEnded] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const player = useRef<PlayerRef>(null);

  const layout = LAYOUTS[orientation];
  const timeline = TIMELINES[cut];
  const inputProps = useMemo<FilmProps>(() => ({ cut, skin, orientation }), [cut, skin, orientation]);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    if (import.meta.env.DEV) (window as unknown as { __film?: PlayerRef }).__film = p;
    const detach = attachSpeech(p, timeline.voiced);
    const onEnded = () => setEnded(true);
    const onPlay = () => setEnded(false);
    p.addEventListener('ended', onEnded);
    p.addEventListener('play', onPlay);
    if (autoplay) {
      p.seekTo(0);
      p.play();
      setAutoplay(false);
    }
    return () => {
      detach();
      p.removeEventListener('ended', onEnded);
      p.removeEventListener('play', onPlay);
    };
  }, [cut, timeline, autoplay]);

  const playCut = useCallback(
    (next: Cut) => {
      setEnded(false);
      if (next === cut) {
        player.current?.seekTo(0);
        player.current?.play();
      } else {
        setCut(next);
        setAutoplay(true);
      }
    },
    [cut]
  );

  const renderPoster: RenderPoster = useCallback(
    () => (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          background: 'radial-gradient(ellipse at 50% 40%, rgba(39,69,47,0.93) 0%, rgba(20,38,28,0.97) 75%)',
          color: '#f7f2e6',
          pointerEvents: 'none',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gold-500 shadow-lg sm:h-24 sm:w-24">
          <Play className="ml-1 h-9 w-9 fill-forest-950 text-forest-950 sm:h-11 sm:w-11" />
        </span>
        <span className="flex items-center gap-2.5 text-lg font-semibold sm:text-2xl">
          <CompassMark size={34} tone="dark" /> Watch Fortuna at work
        </span>
        <span className="text-sm text-sand-300 sm:text-base">A {minutes(cut)}-minute film · sound on · fictional family</span>
      </div>
    ),
    [cut]
  );

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-sand-900">
      <header className="border-b border-sand-200 bg-[#F2EEE5]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <a href="#/" className="flex items-center gap-3 text-forest-800" aria-label="Berth: Fortuna, a household finance agent">
            <BerthWordmark height={22} />
            <span className="h-7 w-px bg-sand-300" aria-hidden />
            <span>
              <span className="font-serif-editorial block text-lg font-medium leading-tight">Fortuna</span>
              <span className="block text-[11px] text-sand-600">A household finance agent · public demo</span>
            </span>
          </a>
          <span className="text-xs text-sand-600">Fictional household · no login · not advice</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-0 pb-14 pt-0 sm:px-6 sm:pt-8">
        <div className="relative overflow-hidden bg-sand-950 shadow-xl sm:rounded-2xl">
          <Player
            key={cut}
            ref={player}
            component={Film}
            inputProps={inputProps}
            durationInFrames={timeline.total}
            fps={FPS}
            compositionWidth={layout.width}
            compositionHeight={layout.height}
            style={{ width: '100%' }}
            controls
            clickToPlay
            doubleClickToFullscreen
            allowFullscreen
            showVolumeControls
            spaceKeyToPlayOrPause
            renderPoster={cut === firstCut ? renderPoster : undefined}
            showPosterWhenUnplayed
            moveToBeginningWhenEnded={false}
            acknowledgeRemotionLicense
          />
          {ended && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[12%] z-10 flex flex-col items-center gap-2 px-4 text-center text-white sm:gap-3">
              {cut !== 'full' ? (
                <>
                  <button
                    type="button"
                    onClick={() => playCut('full')}
                    className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-full bg-gold-500 px-6 text-base font-semibold text-forest-950 shadow-lg hover:bg-gold-400 sm:text-lg"
                  >
                    <Play className="h-5 w-5 fill-forest-950" /> Watch the full film ({minutes('full')} min)
                  </button>
                  <button
                    type="button"
                    onClick={() => playCut(cut)}
                    className="pointer-events-auto inline-flex min-h-11 items-center gap-2 px-3 text-sm text-sand-300 hover:text-white"
                  >
                    <RotateCcw className="h-4 w-4" /> Replay the {minutes(cut)}-minute cut
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => playCut('full')}
                  className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-5 text-sm font-semibold hover:bg-white/25"
                >
                  <RotateCcw className="h-4 w-4" /> Watch again
                </button>
              )}
            </div>
          )}
        </div>

        <section className="mt-6 px-4 sm:px-0">
          <p className="max-w-3xl text-base leading-relaxed text-sand-700 sm:text-lg">
            Fortuna, from Berth, is a specialist agent that lives inside a family's everyday AI assistant. It reads their records overnight, applies
            cited tax rules, checks its own plans, and remembers what they decided and why. The family makes every call, and it never moves
            money.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <EntryCard
              href="#/numbers"
              icon={<Calculator className="h-5 w-5" />}
              title="See the numbers"
              body="Every figure in the film, worked out: alerts, calculations, sources and a 401(k) simulator."
            />
            <EntryCard
              href="#/architecture"
              icon={<Boxes className="h-5 w-5" />}
              title="Open architecture"
              body="How Fortuna is built: skills, rule files and the household ledger, with links to the code."
            />
          </div>
          <p className="mt-6 text-xs leading-relaxed text-sand-500">
            The Patels and their records are fictional. Nothing here is tax, legal or investment advice. Voices are AI-generated text-to-speech.
            Code: <a className="underline hover:text-sand-700" href={REPO_URL}>{REPO_URL.replace('https://', '')}</a>
          </p>
        </section>
      </main>
    </div>
  );
};

const EntryCard: React.FC<{ href: string; icon: React.ReactNode; title: string; body: string }> = ({ href, icon, title, body }) => (
  <a
    href={href}
    className="group flex items-start gap-3 rounded-xl border border-sand-200 bg-white p-4 shadow-xs transition hover:border-forest-300 hover:shadow-sm"
  >
    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-700">{icon}</span>
    <span className="min-w-0">
      <span className="flex items-center gap-1.5 text-base font-semibold text-sand-900">
        {title}
        <ArrowRight className="h-4 w-4 text-sand-400 transition group-hover:translate-x-0.5 group-hover:text-forest-700" />
      </span>
      <span className="mt-1 block text-sm leading-snug text-sand-600">{body}</span>
    </span>
  </a>
);

export default FilmPage;
