// Visual QA: visits every page in the browser preview and screenshots it,
// collecting console errors. Usage: node scripts/qa-screens.mjs [baseUrl]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] || 'http://127.0.0.1:5173/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, '..', 'analysis', 'qa');
fs.mkdirSync(outDir, { recursive: true });

const chromePath = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe'),
].find((p) => fs.existsSync(p));

const pages = [
  'home',
  'performance',
  'device',
  'battery',
  'storage',
  'network',
  'diagnostics',
  'updates',
  'privacy',
  'startup',
  'utilities',
  'settings',
  'about',
];

const browser = await chromium.launch({
  executablePath: chromePath,
  headless: true,
  args: ['--disable-gpu', '--hide-scrollbars'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`[console] ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));

await page.goto(base, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

for (const id of pages) {
  const label = {
    home: 'Home',
    performance: 'Performance',
    device: 'My device',
    battery: 'Battery',
    storage: 'Storage',
    network: 'Network',
    diagnostics: 'Diagnostics',
    updates: 'Updates',
    privacy: 'Privacy',
    startup: 'Startup',
    utilities: 'Utilities',
    settings: 'Settings',
    about: 'About',
  }[id];
  const btn = page.locator('.rail-item', { hasText: label }).first();
  await btn.click();
  await page.waitForTimeout(id === 'diagnostics' ? 300 : 450);
  if (id === 'diagnostics') {
    const run = page.getByRole('button', { name: /run scan/i });
    if (await run.count()) {
      await run.first().click();
      await page.waitForTimeout(1400);
    }
  }
  await page.screenshot({ path: path.join(outDir, `${String(pages.indexOf(id) + 1).padStart(2, '0')}-${id}.png`) });
  console.log('shot', id);
}

// Also capture the light theme home.
await page.locator('.rail-item', { hasText: 'Settings' }).first().click();
await page.waitForTimeout(300);
await page.getByRole('button', { name: /Light/i }).first().click();
await page.waitForTimeout(300);
await page.locator('.rail-item', { hasText: 'Home' }).first().click();
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(outDir, 'light-home.png') });

// Narrow layout check (phone width).
await page.setViewportSize({ width: 820, height: 1000 });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(outDir, 'narrow-home.png') });

// Per-page text content check.
const bodyText = await page.locator('body').innerText();
const hasPaywall = /subscribe|paywall|upgrade|buy now|\$\d/i.test(bodyText);
console.log('paywall words on home:', hasPaywall);
console.log('errors:', errors.length ? errors : 'none');

await browser.close();
