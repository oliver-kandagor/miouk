import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@miouk/core': fileURLToPath(new URL('../../packages/core/src', import.meta.url)), '@miouk/ui': fileURLToPath(new URL('../../packages/ui/src', import.meta.url)) } },
  define: { __MIOUK_WEB_FAKE__: 'true', __MIOUK_DEV__: 'true', __MIOUK_VERSION__: '"1.0.0"', __MIOUK_COMMIT__: '"0000000"' },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
