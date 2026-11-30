import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@memotic/core': fileURLToPath(new URL('../../packages/core/src', import.meta.url)), '@memotic/ui': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)) } },
  define: { __MEMOTIC_WEB_FAKE__: 'true', __MEMOTIC_DEV__: 'true', __MEMOTIC_VERSION__: '"1.0.0"', __MEMOTIC_COMMIT__: '"0000000"' },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
