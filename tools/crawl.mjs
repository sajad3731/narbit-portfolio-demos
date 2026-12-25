// Usage: node crawl.mjs <baseUrl> [maxPages] [startPaths comma]
import { createRequire } from 'node:module';
const require = createRequire('/Users/sajadmahdian/Projects/OTHERS/NARBIT-CO/narbit/client-panel/node_modules/');
const { chromium } = require('playwright');
const base = process.argv[2];
const max = Number(process.argv[3] ?? 300);
const starts = (process.argv[4] ?? '/').split(',');
const pattern = (p) => p.replace(/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, ':id').replace(/\/\d+(?=\/|$)/g, '/:n');
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-proxy-server'] });
const ctx = await browser.newContext({ ...(process.env.STATE ? { storageState: process.env.STATE } : {}), viewport: { width: 1440, height: 900 }, locale: 'fa-IR', ignoreHTTPSErrors: true });
const seen = new Set(); const queue = [...starts]; const report = [];
const external = new Set();
while (queue.length && seen.size < max) {
  const path = queue.shift(); const key = pattern(path.split('?')[0]);
  if (seen.has(key)) continue; seen.add(key);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' || /\[demo\]/.test(m.text())) errors.push(m.type() + ': ' + m.text().slice(0, 200)); });
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== new URL(base).origin && !u.protocol.startsWith('data')) external.add(u.host); });
  try {
    await page.goto(base + path, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1200);
  } catch (e) { errors.push('goto: ' + e.message.slice(0, 120)); }
  const finalPath = new URL(page.url()).pathname;
  const body = (await page.locator('body').innerText().catch(() => '')).slice(0, 4000);
  if (/Something went wrong|Application error|خطایی رخ داد|Unexpected Application Error|(?:^|\s)404(?:\s|$)|Page not found|صفحه.*یافت نشد/i.test(body)) errors.push('text: ' + body.match(/.{0,60}(Something went wrong|Application error|خطایی رخ داد|Unexpected Application Error|(?:^|\s)404(?:\s|$)|Page not found|صفحه.*یافت نشد).{0,60}/i)?.[0]);
  const links = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href'))).catch(() => []);
  for (const h of links) {
    if (!h || !h.startsWith('/') || h.startsWith('//')) continue;
    if (/\.(pdf|csv|png|jpg|svg|xlsx)$/.test(h)) continue;
    if (!seen.has(pattern(h.split('?')[0]))) queue.push(h.split('#')[0]);
  }
  report.push({ path, finalPath, errors, len: body.length });
  console.log(`${errors.length ? 'ERR' : 'ok '} ${path}${finalPath !== path ? ' -> ' + finalPath : ''} (${body.length})${errors.length ? '\n    ' + [...new Set(errors)].slice(0, 6).join('\n    ') : ''}`);
  await page.close();
}
console.log(`pages: ${report.length}, with errors: ${report.filter((r) => r.errors.length).length}`);
console.log('external hosts:', [...external].join(', '));
await browser.close();
