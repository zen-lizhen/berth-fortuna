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
 *   node scripts/render-video.mjs --props '{"skin":"laptop"}' # any input props, as JSON
 *   node scripts/render-video.mjs --composition Pitch --stills 60,900 --out dir  # several frames, one bundle
 *   node scripts/render-video.mjs --composition Pitch --face-dir ~/private/clips  # with the presenter's clips
 *
 * --face-dir copies the presenter's clips into this render's own bundle only, and
 * removes them when the render ends: they never go in public/ or a deploy.
 */
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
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
const stills = opt('stills');
const out = expand(opt('out', still ? `${compositionId}-${still}.png` : path.join(os.homedir(), 'Downloads', 'berth-fortuna-demo-2min.mp4')));
const frames = opt('frames');
const skin = opt('skin');
const faceDir = opt('face-dir') && expand(opt('face-dir'));

if (!existsSync(CHROME)) {
  console.error(`Google Chrome not found at ${CHROME}. Set CHROME_PATH to a Chrome or Chromium executable.`);
  process.exit(1);
}

console.log('Bundling…');
const serveUrl = await bundle({
  entryPoint: path.join(ROOT, 'src', 'render', 'index.ts'),
  publicDir: path.join(ROOT, 'public'),
});

let faceCopy;
if (faceDir) {
  faceCopy = path.join(serveUrl, 'public', 'face');
  for (const f of readdirSync(faceDir).filter((f) => f.endsWith('.mp4'))) cpSync(path.join(faceDir, f), path.join(faceCopy, f));
  process.on('exit', () => rmSync(faceCopy, { recursive: true, force: true }));
}

const inputProps = { ...(skin ? { skin } : {}), ...(faceDir ? { face: 'face' } : {}), ...JSON.parse(opt('props', '{}')) };
const common = { serveUrl, inputProps, browserExecutable: CHROME, chromeMode: 'chrome-for-testing' };
const composition = await selectComposition({ ...common, id: compositionId });
console.log(`${composition.id}: ${composition.width}×${composition.height}, ${(composition.durationInFrames / composition.fps).toFixed(1)}s`);

if (stills) {
  for (const f of stills.split(',').map(Number)) {
    const file = path.join(out, `${compositionId}-${String(f).padStart(5, '0')}.png`);
    await renderStill({ ...common, composition, frame: f, output: file });
    console.log(`  ${file}`);
  }
} else if (still) {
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
