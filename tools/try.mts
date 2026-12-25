import { demoFetch } from './target/server';
const [, , ...urls] = process.argv;
for (const u of urls) {
  const r = await demoFetch(u);
  console.log(u, r.status, JSON.stringify(await r.json()).slice(0, 900));
}
