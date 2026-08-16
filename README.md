# Idea Workspace — Cursor handoff

This bundle contains the current working source, product brief, decisions, data model, current task, and a verified demo reference.

## Open in Cursor

1. Extract this ZIP.
2. Open the extracted `idea-workspace-cursor-handoff` folder in Cursor.
3. Open `CURSOR_START_HERE.md` and paste its prompt into Cursor Agent.
4. In Cursor terminal, run:

```bash
npm install
npm run dev
```

5. Open the local URL shown in the terminal.

Requirements: Node.js 22.13 or newer. The handoff scripts were adjusted to run on Windows, macOS, and Linux.

## Current demo

Live demo: https://idea-workspace.christopherbal290793.chatgpt.site

The demo is currently owner-only. Open it using the same ChatGPT account that owns the site.

The source in this bundle includes the latest local change: template structure preview inside the New Idea modal. This small change may be newer than the deployed demo.

## Read in this order

1. `docs/PRODUCT_BRIEF.md`
2. `docs/CURRENT_STATE.md`
3. `docs/CURRENT_TASK.md`
4. `docs/DATA_MODEL.md`
5. `docs/ROADMAP.md`
6. `docs/IDEA_TO_SHIP_FRAMEWORK.md`

## Important constraints

- Local-first and single-user for the current MVP.
- No AI API. The app generates prompts for manual copy/paste.
- Keep existing localStorage data compatible.
- Do not add authentication, database, or cloud sync yet.
- Do not rebuild the visual system from scratch.
- Implement one vertical slice at a time and test it before continuing.

## Main code

- `app/page.tsx`: current UI, state, data model, and interaction logic.
- `app/globals.css`: visual system and responsive layout.
- `app/layout.tsx`: metadata and app shell.
- `public/sw.js`: offline service worker.
- `public/manifest.webmanifest`: installable PWA metadata.

The current prototype intentionally keeps most logic in one file. Before adding multiple complex capabilities, Cursor may extract small components without changing behavior, but broad refactoring is not the first task.
