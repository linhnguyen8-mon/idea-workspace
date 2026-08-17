# AGENTS.md

Idea Workspace is a local-first, single-user app that helps turn raw ideas into
structured product decisions. All app data lives in the browser `localStorage`;
there is no backend, auth, or database in the running product. Most UI and logic
live in `app/page.tsx`, with the visual system in `app/globals.css`.

For product/context, read `README.md`, `CURSOR_START_HERE.md`, and the `docs/`
files (`PRODUCT_BRIEF.md`, `CURRENT_STATE.md`, `CURRENT_TASK.md`, `DATA_MODEL.md`).
Repository constraints also live in `.cursor/rules/idea-workspace.mdc`.

## Cursor Cloud specific instructions

- Dev server: `npm run dev` runs `next dev` (Turbopack) on `http://localhost:3000`.
  This is the primary dev command even though the project is also a
  vinext/Vite + Cloudflare Workers project. It starts in well under a second and
  serves the interactive app; the UI is fully client-rendered (`app/page.tsx` is
  a `"use client"` component), so a raw `curl` of `/` only returns the app shell —
  verify real behavior in a browser.
- Workers runtime (optional): `npm run dev:workers` runs `vite`, which boots the
  full Cloudflare Workers/Miniflare runtime via `worker/index.ts`. Use this only
  when you specifically need to exercise Worker/D1/R2 behavior; normal feature
  work does not need it.
- Tests: `npm test` first runs `vinext build` and then a Node test
  (`tests/rendered-html.test.mjs`) against the built `dist/server/index.js`, so a
  failing build fails the test. Build alone is `npm run build` (`vinext build`).
- Lint: `npm run lint` (ESLint via `eslint-config-next`).
- Database is intentionally inert: `.openai/hosting.json` has `d1: null`, and
  `getDb()` in `db/index.ts` throws if called without a D1 binding. The current
  product does not use it, so do not wire up a database unless a task explicitly
  requires it.
- `scripts/install-ci.sh` (`npm run install:ci`) is a hardened, bounded CI-only
  installer that runs under the `scripts/sites-env.sh` sandbox wrapper (custom
  `HOME`, npm cache, flock, timeouts). It is not needed for normal development —
  plain `npm install` is sufficient here.
