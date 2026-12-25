import { createRequire } from 'node:module';
const require = createRequire('/Users/sajadmahdian/Projects/OTHERS/NARBIT-CO/narbit/client-panel/node_modules/');
const { chromium } = require('playwright');
const [base, ...paths] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-proxy-server'] });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true, ...(process.env.STATE ? { storageState: process.env.STATE } : {}) });
for (const p of paths) {
  const pg = await ctx.newPage(); const log = [];
  pg.on('console', (m) => log.push(m.type() + ': ' + m.text().slice(0, 160)));
  pg.on('pageerror', (e) => log.push('pageerror: ' + e.message.slice(0, 160)));
  pg.on('framenavigated', (f) => { if (f === pg.mainFrame()) log.push('nav: ' + f.url()); });
  await pg.goto(base + p, { waitUntil: 'networkidle' }).catch(() => {});
  await pg.waitForTimeout(6000);
  console.log('==', p, '->', pg.url(), '\n  ' + [...new Set(log)].slice(0, 12).join('\n  '));
  console.log('  text:', (await pg.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 200));
  await pg.close();
}
await b.close();
