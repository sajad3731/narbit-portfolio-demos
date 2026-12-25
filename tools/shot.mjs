import { createRequire } from 'node:module';
const require = createRequire('/Users/sajadmahdian/Projects/OTHERS/NARBIT-CO/narbit/client-panel/node_modules/');
const { chromium } = require('playwright');
const [base, out, ...paths] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-proxy-server'] });
const ctx = await b.newContext({ ...(process.env.STATE ? { storageState: process.env.STATE } : {}), viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
let i = 0;
for (const p of paths) { const pg = await ctx.newPage(); await pg.goto(base + p, { waitUntil: 'networkidle' }).catch(()=>{}); await pg.waitForTimeout(1500); await pg.screenshot({ path: `${out}-${i++}.png` }); await pg.close(); }
await b.close();
