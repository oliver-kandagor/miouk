#!/usr/bin/env node
// Local check of the Memotic calendar front end: serves memotic-web/, screenshots it
// at desktop and phone sizes, and prints console errors plus a few measurements.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';
import { ROOT } from './env.mjs';

const DIR = join(ROOT, 'memotic-web');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  const path = join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname.replace(/\/$/, '/index.html')));
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((r) => server.listen(5188, r));

const browser = await chromium.launch({ channel: 'chromium', headless: true });
const errors = [];
for (const [name, viewport] of [
  ['desktop', { width: 1280, height: 900 }],
  ['phone', { width: 390, height: 844 }],
]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  page.on('console', (m) => m.type() === 'error' && errors.push(`${name}: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`${name}: ${e.message}`));
  await page.goto('http://localhost:5188/');
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(ROOT, '.output', 'design', `web-${name}.png`), fullPage: false });
  const info = await page.evaluate(() => ({
    summary: document.querySelector('#week-summary')?.textContent,
    blocks: document.querySelectorAll('.block').length,
    columns: document.querySelectorAll('.column').length,
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    nowline: !!document.querySelector('.today-col'),
  }));
  console.log(name, JSON.stringify(info));
  // Open a detail, then the sheet, and shoot both on desktop.
  if (name === 'desktop') {
    await page.locator('.block').first().click();
    await page.evaluate(() => document.querySelector('.today-col')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(ROOT, '.output', 'design', 'web-nowline.png') });
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(ROOT, '.output', 'design', 'web-detail.png') });
    await page.locator('#add-class').click();
    await page.waitForTimeout(250);
    await page.screenshot({ path: join(ROOT, '.output', 'design', 'web-sheet.png') });
  }
  await page.close();
}
console.log(errors.length ? `console errors:\n${errors.join('\n')}` : 'console errors: none');
await browser.close();
server.close();
