// Rasterise the Memotic mark (SVG) to the landing page's PNG icons: favicon 32,
// apple-touch 180, and the social cards' mark. Playwright's Chromium draws the
// SVG, so the result matches what browsers show.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { ROOT } from './env.mjs';

const SVG = readFileSync(join(ROOT, 'packages/ui/src/assets/memotic-mark.svg'), 'utf8');
const OUT = join(ROOT, 'apps/landing/public');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'chromium', headless: true });
for (const [file, size] of [
  ['favicon-32.png', 32],
  ['apple-touch-icon.png', 180],
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;background:transparent">${SVG.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body>`);
  await page.screenshot({ path: join(OUT, file), omitBackground: true });
  console.log(`wrote ${file} (${size}px)`);
  await page.close();
}
await browser.close();
