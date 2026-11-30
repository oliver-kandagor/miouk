#!/usr/bin/env node
// The pictures the Play Store listing needs, written to .output/store/:
// the 512 icon (no transparency, as Play requires), the 1024x500 feature
// graphic, and five phone screenshots taken from the app itself at 1080 wide.
//
//   node apps/mobile/scripts/play-shots.mjs   (pnpm mobile:store)
//
// The screenshots come from pnpm mobile:web with the synthetic demo account, so
// nothing real is ever photographed. Play takes PNG or JPEG with no alpha, at
// least 320 px on the short side; these are 1080 x 2400, well past the bar.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { MOBILE, ROOT } from './env.mjs';

const OUT = join(ROOT, '.output/store');
mkdirSync(join(OUT, 'screenshots'), { recursive: true });

const PORT = 5178;
const server = spawn('pnpm', ['exec', 'vite', '--mode', 'web', '--port', String(PORT), '--strictPort'], { cwd: MOBILE, stdio: ['ignore', 'pipe', 'inherit'], detached: true });
await new Promise((resolve) => server.stdout.on('data', (d) => String(d).includes(String(PORT)) && resolve()));

const browser = await chromium.launch({ channel: 'chromium', headless: true });
const page = await browser.newPage({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 3 });
const base = `http://localhost:${PORT}/?demo=1&lang=en&names=en`;

// The icon: the badge, flattened onto the page colour, exactly 512 x 512.
const mark = readFileSync(join(ROOT, 'packages/ui/src/assets/memotic-mark.png')).toString('base64');
const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
await iconPage.setContent(`<body style="margin:0"><div style="width:512px;height:512px;background:#fafafb;display:grid;place-items:center"><img src="data:image/png;base64,${mark}" style="width:400px;height:400px"></div></body>`);
await iconPage.waitForTimeout(300);
await iconPage.screenshot({ path: join(OUT, 'icon-512.png') });
await iconPage.close();

// The feature graphic: 1024 x 500, the mark, the name and one line.
const graphicPage = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await graphicPage.setContent(`<body style="margin:0;font-family:Inter,system-ui,sans-serif">
  <div style="width:1024px;height:500px;background:linear-gradient(135deg,#fdf6f0 0%,#fafafb 55%,#f6efe8 100%);display:flex;align-items:center;gap:40px;padding:0 72px;box-sizing:border-box">
    <img src="data:image/png;base64,${mark}" style="width:220px;height:220px">
    <div>
      <div style="font-size:64px;font-weight:700;letter-spacing:-0.02em;color:#1b1a17">Memotic</div>
      <div style="font-size:28px;color:#5b5750;margin-top:10px;line-height:1.35">Your OUK tasks, classes<br>and attendance in one place</div>
      <div style="font-size:19px;color:#8a8479;margin-top:18px">Unofficial. Reads your own SOMAS. No password.</div>
    </div>
  </div></body>`);
await graphicPage.waitForTimeout(300);
await graphicPage.screenshot({ path: join(OUT, 'feature-graphic.png') });
await graphicPage.close();

// Five screens, in the order a student meets them, reached the way the app
// reaches them: the demo account, then the tab bar.
await page.goto(base, { waitUntil: 'load' });
await page.waitForFunction(() => typeof window.__memoticEnterDemo === 'function');
await page.evaluate(() => window.__memoticEnterDemo?.());
await page.waitForTimeout(2500);
const notNow = page.getByRole('button', { name: /^(not now|nanti)$/i }).first();
if (await notNow.isVisible().catch(() => false)) {
  await notNow.click();
  await page.waitForTimeout(900);
}
const shot = async (file) => {
  await page.waitForTimeout(900);
  await page.screenshot({ path: join(OUT, 'screenshots', `${file}.png`) });
  console.log(file, await page.evaluate(() => document.querySelector('main h1, main h2')?.textContent?.trim() ?? ''));
};
await shot('01-overview');
for (const [tab, file] of [
  ['Tasks', '02-tasks'],
  ['Calendar', '03-calendar'],
  ['Attendance', '04-attendance'],
  ['More', '05-more'],
]) {
  const el = page.getByRole('tab', { name: new RegExp(`^${tab}`, 'i') }).first();
  if (await el.count()) {
    await el.click();
    await shot(file);
  } else console.log('no tab', tab);
}

await browser.close();
process.kill(-server.pid);
console.log(`Store pictures: ${OUT}`);
