/**
 * Entry point for rendering the film to a video file (scripts/render-video.mjs),
 * separate from the website. Remotion bundles this file with webpack.
 */
import { registerRoot } from 'remotion';
import { RenderRoot } from './Root';

registerRoot(RenderRoot);
