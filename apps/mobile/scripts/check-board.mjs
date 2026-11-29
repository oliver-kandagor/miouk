#!/usr/bin/env node
// One-off geometry check of the week board: is the sticky time gutter inside the
// scroller, and are its labels fully visible? Prints rects, no screenshots.
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { MOBILE } from './env.mjs';

const server = spawn('pnpm', ['exec', 'vite', '--mode', 'web', '--port', '5176', '--strictPort'], { cwd: MOBILE, stdio: ['ignore', 'pipe', 'inherit'], detached: true });
await new Promise((r) => server.stdout.on('data', (d) => String(d).includes('5176') && r()));
const browser = await chromium.launch({ channel: 'chromium', headless: true });
const page = await browser.newPage({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'id-ID' });
await page.goto('http://localhost:5176/');
await page.waitForTimeout(2500);
await page.getByRole('tab', { name: /Kalender/i }).click();
await page.waitForTimeout(1200);
const out = await page.evaluate(() => {
  const scroller = [...document.querySelectorAll('div')].find((d) => d.className.includes('overflow-x-auto') && d.querySelector('[data-today="1"]'));
  const gutter = scroller?.firstElementChild?.firstElementChild;
  const labels = [...(gutter?.querySelectorAll('div') ?? [])].slice(1).map((d) => d.textContent.trim());
  const g = gutter?.getBoundingClientRect();
  const s = scroller?.getBoundingClientRect();
  const first = gutter?.querySelectorAll('div')[1]?.getBoundingClientRect();
  return { labels, scrollLeft: scroller?.scrollLeft, gutter: g && { left: g.left, width: g.width }, scroller: s && { left: s.left, width: s.width }, label: first && { left: first.left, right: first.right }, scrollWidth: scroller?.scrollWidth, clientWidth: scroller?.clientWidth };
});
console.log(JSON.stringify(out, null, 2));
await browser.close();
process.kill(-server.pid);
