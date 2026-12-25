# NARBIT portfolio demos

Backend-less portfolio builds of the Narbit (crypto exchange) and Nargold (gold and silver) web apps. Each app runs on a fake login and an in-browser mock API filled with fictional data. Nothing talks to a real server, and changes last until a page reload.

## Live

| App | URL |
|---|---|
| Narbit admin | https://narbit-admin-demo.sajad-mahdian.workers.dev |
| Narbit landing | https://narbit-landing-demo.sajad-mahdian.workers.dev |
| Narbit panel | https://narbit-panel-demo.sajad-mahdian.workers.dev (sign in with any phone and password) |
| Nargold admin | https://nargold-admin-demo.sajad-mahdian.workers.dev |
| Nargold landing | https://nargold-landing-demo.sajad-mahdian.workers.dev |
| Nargold panel | https://nargold-panel-demo.sajad-mahdian.workers.dev (sign in with any phone and password) |

## Repositories

Clone each app repo next to this one, with the folder names below, so the deploy configs find the build output:

```
portfolio-demos/            <- this repo
  narbit-admin/             <- narbit-admin-panel (branch demo/portfolio)
  narbit-client/            <- narbit-client-panel (landing + panel monorepo)
  nargold-admin/            <- nargold-admin-panel
  nargold-client/           <- nargold-client-panel (landing + panel monorepo)
```

## Build and deploy

Admin panels (Vite):

```bash
yarn install
npx vite build --mode demo
```

`narbit-admin` deploys with its own `wrangler.jsonc` (`npx wrangler@latest deploy` in that folder). `nargold-admin` deploys from `deploy/nargold-admin-demo`.

Client monorepos (pnpm, built with vinext for Cloudflare Workers). The demo flag is in `apps/<app>/.env` (`NEXT_PUBLIC_DEMO_MODE=true`):

```bash
pnpm install
cd apps/landing   # or apps/panel
npx vite build    # ends with "No build output found in .../dist": harmless, the output is in .cloudflare/
```

Then deploy from `deploy/<name>-demo` with `npx wrangler@latest deploy`.

## Where the mock lives

- Admin panels: `src/demo/` (`server.ts` axios adapter, `fake.ts` value generator, `configs.ts`, `schema.json`).
- Client monorepos: `libs/data/src/demo/`. `custom-fetch.ts` routes to it when `NEXT_PUBLIC_DEMO_MODE=true`.
- `tools/next-demo/`: master copies of the client mock (`fake.ts` is shared by both brands; `configs.<brand>.ts` and `fixed.<brand>.ts` are per brand).
- `tools/`: crawl and screenshot scripts (Playwright) used to check every route.

## Scrubbed

- Company hosts, CI and infrastructure files, chat widget IDs, error-reporting keys, analytics and map embeds.
- Company legal IDs, registration numbers and addresses are replaced with fictional values.
- Contributor identities are anonymized.

## Known limits

- `workers.dev` is throttled on some Iranian networks, so a first load can stall without a VPN. A reload usually works.
