#!/usr/bin/env node
/**
 * Render the film to an MP4 (H.264 video, AAC audio) with Remotion, using the
 * Google Chrome already installed on this Mac, so Remotion downloads no browser.
 *
 *   node scripts/render-video.mjs                          # 2-minute demo cut
 *   node scripts/render-video.mjs --out ~/Downloads/x.mp4  # choose the file
 *   node scripts/render-video.mjs --composition FortunaFull
 *   node scripts/render-video.mjs --skin laptop            # phone (default), laptop or thread
 *   node scripts/render-video.mjs --frames 0-299           # a range only, for checking
 *   node scripts/render-video.mjs --still 1234 --out f.png # one frame as a picture
 */
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const expand = (p) => path.resolve(p.replace(/^~(?=$|\/)/, os.homedir()));

const compositionId = opt('composition', 'FortunaDemo');
const still = opt('still');
const out = expand(opt('out', still ? `${compositionId}-${still}.png` : path.join(os.homedir(), 'Downloads', 'berth-fortuna-demo-2min.mp4')));
const frames = opt('frames');
const skin = opt('skin');

if (!existsSync(CHROME)) {
  console.error(`Google Chrome not found at ${CHROME}. Set CHROME_PATH to a Chrome or Chromium executable.`);
  process.exit(1);
}

console.log('Bundling…');
const serveUrl = await bundle({
  entryPoint: path.join(ROOT, 'src', 'render', 'index.ts'),
  publicDir: path.join(ROOT, 'public'),
});

const inputProps = skin ? { skin } : {};
const common = { serveUrl, inputProps, browserExecutable: CHROME, chromeMode: 'chrome-for-testing' };
const composition = await selectComposition({ ...common, id: compositionId });
console.log(`${composition.id}: ${composition.width}×${composition.height}, ${(composition.durationInFrames / composition.fps).toFixed(1)}s`);

if (still) {
  await renderStill({ ...common, composition, frame: Number(still), output: out });
} else {
  let last = -1;
  await renderMedia({
    ...common,
    composition,
    codec: 'h264',
    audioCodec: 'aac',
    audioBitrate: '160k',
    crf: 20,
    pixelFormat: 'yuv420p',
    outputLocation: out,
    frameRange: frames ? frames.split('-').map(Number) : null,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct >= last + 10) {
        last = pct;
        console.log(`  ${pct}%`);
      }
    },
  });
}
console.log(`Wrote ${out}`);
