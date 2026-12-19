/**
 * The compositions that can be rendered to video. The website plays the same
 * Film component in a Remotion Player; here it is drawn frame by frame.
 *
 * - FortunaDemo: the 2-minute demo cut, 1920×1080, for the submission deck.
 * - FortunaFull: the whole film, same size.
 * - Pitch: the 6-minute pitch video, narration scenes around the demo.
 * - DeckDemoSlide, DeckArchitecture: slides 4 and 10 of the pitch deck, as 2560×1440 stills.
 */
import { useEffect, useState } from 'react';
import { Composition, continueRender, delayRender } from 'remotion';
import { Film, type FilmProps } from '../film/Film';
import { FPS, TIMELINES } from '../film/timeline';
import { LAYOUTS } from '../film/theme';
import { ArchitectureSlide, DemoSlide } from '../pitch/DeckSlides';
import { PITCH_FRAMES, Pitch, type PitchProps } from '../pitch/Pitch';
import { DECK } from '../pitch/deck';

/** The fonts the website loads in index.html, plus Lora for the pitch deck's headings. */
const FONTS_CSS =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Lora:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;1,6..72,500&display=block';
const FACES = [
  '400 20px Inter', '500 20px Inter', '600 20px Inter', '700 20px Inter', '800 20px Inter',
  '500 20px "JetBrains Mono"', '500 20px Newsreader', '600 20px Newsreader',
  '400 20px Lora', '500 20px Lora', '600 20px Lora', '700 20px Lora',
];

/** Holds the first frame until the fonts have loaded, so no frame is drawn in a fallback font. */
function useFonts() {
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = FONTS_CSS;
    link.onload = () => {
      Promise.all(FACES.map((face) => document.fonts.load(face)))
        .then(() => document.fonts.ready)
        .finally(() => continueRender(handle));
    };
    link.onerror = () => continueRender(handle);
    document.head.appendChild(link);
  }, [handle]);
}

const FilmWithFonts: React.FC<FilmProps> = (props) => {
  useFonts();
  return <Film {...props} />;
};

function withFonts<P extends object>(Component: React.ComponentType<P>): React.FC<P> {
  return (props) => {
    useFonts();
    return <Component {...props} />;
  };
}

const DemoSlideWithFonts = withFonts(DemoSlide);
const ArchitectureSlideWithFonts = withFonts(ArchitectureSlide);
const PitchWithFonts = withFonts(Pitch);

const { width, height } = LAYOUTS.landscape;

export const RenderRoot: React.FC = () => (
  <>
    <Composition
      id="FortunaDemo"
      component={FilmWithFonts}
      durationInFrames={TIMELINES.demo.total}
      fps={FPS}
      width={width}
      height={height}
      defaultProps={{ cut: 'demo', skin: 'phone', orientation: 'landscape', standalone: true } satisfies FilmProps}
    />
    <Composition
      id="FortunaFull"
      component={FilmWithFonts}
      durationInFrames={TIMELINES.full.total}
      fps={FPS}
      width={width}
      height={height}
      defaultProps={{ cut: 'full', skin: 'phone', orientation: 'landscape', standalone: true } satisfies FilmProps}
    />
    <Composition
      id="Pitch"
      component={PitchWithFonts}
      durationInFrames={PITCH_FRAMES}
      fps={FPS}
      width={width}
      height={height}
      defaultProps={{ captions: true } satisfies PitchProps}
    />
    <Composition id="DeckDemoSlide" component={DemoSlideWithFonts} durationInFrames={1} fps={FPS} width={DECK.width} height={DECK.height} />
    <Composition id="DeckArchitecture" component={ArchitectureSlideWithFonts} durationInFrames={1} fps={FPS} width={DECK.width} height={DECK.height} />
  </>
);
