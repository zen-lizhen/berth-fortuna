import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Git ref the page's "view source" links point at: the commit being built, so the links
 * keep working after the branch is merged or deleted. Falls back to `main` when there is
 * no git checkout (for example a remote build).
 */
function sourceRef(): string {
  if (process.env.SOURCE_REF) return process.env.SOURCE_REF;
  try {
    return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'main';
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __SOURCE_REF__: JSON.stringify(sourceRef()),
  },
});
