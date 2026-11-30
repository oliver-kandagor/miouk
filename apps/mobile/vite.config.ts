import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { build, defineConfig, type Plugin } from 'vite';
import pkg from './package.json' with { type: 'json' };

// Modes: "web" (pnpm mobile:web), "debug" (pnpm mobile:apk:debug), production (release APK).
// "web" mode (pnpm mobile:web): the UI in a desktop browser with fake
// adaptors and fixtures, for checking layouts in DevTools' phone mode. It
// sends no request. Other modes build the app that goes into the APK.
const alias = {
  '@memotic/core': fileURLToPath(new URL('../../packages/core/src', import.meta.url)),
  '@memotic/ui': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)),
  '@': fileURLToPath(new URL('./src', import.meta.url)),
};

/**
 * The commit this build is made from: CI's GITHUB_SHA, else git's HEAD; a
 * local build from a changed tree is marked dirty. Shown on Tentang in debug
 * builds and written to dist/build-info.json (in the APK's assets), which
 * pnpm mobile:install and mobile:fetch-apk read to say which build it is.
 */
function buildCommit(): { commit: string; short: string; dirty: boolean } {
  const git = (...args: string[]) => {
    try {
      return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return '';
    }
  };
  const commit = process.env.GITHUB_SHA || git('rev-parse', 'HEAD') || 'unknown';
  const dirty = !process.env.GITHUB_SHA && git('status', '--porcelain', '--', '.', '../../packages') !== '';
  return { commit, short: commit.slice(0, 7) + (dirty ? '+' : ''), dirty };
}

function buildInfo(mode: string, info: ReturnType<typeof buildCommit>): Plugin {
  return {
    name: 'memotic-build-info',
    apply: 'build',
    writeBundle(options) {
      const dir = options.dir ?? 'dist';
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}/build-info.json`, `${JSON.stringify({ commit: info.commit, dirty: info.dirty, mode, version: pkg.version })}\n`);
    },
  };
}

const commit = buildCommit();

/**
 * The version the screens show. The release's own (package.json) in every
 * build, with one exception: the web mode (pnpm mobile:web, the mockup and
 * audit screenshots; never a release, check-no-dev-code refuses its fakes)
 * may be told to show another with MEMOTIC_SHOT_VERSION, which only the mockup
 * script sets: mockups picture the version that will be public.
 */
const shownVersion = (mode: string): string => {
  const asked = process.env.MEMOTIC_SHOT_VERSION;
  if (mode !== 'web' || !asked) return pkg.version;
  if (!/^\d+\.\d+\.\d+$/.test(asked)) throw new Error(`MEMOTIC_SHOT_VERSION harus x.y.z: ${asked}`);
  return asked;
};

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === 'web' ? [] : [buildInfo(mode, commit)])],
  resolve: { alias },
  // __MEMOTIC_DEV__: the hidden session-age screen, in mobile:web and the debug APK (mode "debug") only.
  define: { __MEMOTIC_VERSION__: JSON.stringify(shownVersion(mode)), __MEMOTIC_COMMIT__: JSON.stringify(commit.short), __MEMOTIC_WEB_FAKE__: JSON.stringify(mode === 'web'), __MEMOTIC_DEV__: JSON.stringify(mode === 'web' || mode === 'debug') },
  server: { port: 5174, strictPort: true },
  // MEMOTIC_LAB=1 with the measuring build (mode "web") also packs the mascot lab (lab/index.html), so one
  // expression can be measured by itself in a device's WebView. Never in a release: check-no-dev-code refuses its marks.
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    ...(mode === 'web' && process.env.MEMOTIC_LAB === '1'
      ? { rollupOptions: { input: { main: fileURLToPath(new URL('./index.html', import.meta.url)), lab: fileURLToPath(new URL('./lab/index.html', import.meta.url)) } } }
      : {}),
  },
}));
