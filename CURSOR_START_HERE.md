# Paste this into Cursor Agent

```text
You are continuing an existing application named Idea Workspace. Do not rebuild it from scratch.

First read only:
- README.md
- docs/PRODUCT_BRIEF.md
- docs/CURRENT_STATE.md
- docs/CURRENT_TASK.md
- docs/DATA_MODEL.md
- app/page.tsx
- app/globals.css

Then:
1. Summarize the product and current task in no more than 8 bullets.
2. List the exact files you expect to change.
3. Explain the state changes and data compatibility risks in beginner-friendly language.
4. Propose the smallest implementation plan that produces a testable vertical slice.
5. Do not code until this plan is clear.

Implementation rules:
- Preserve the current visual language and responsive behavior.
- Preserve the localStorage key and existing stored data shape unless a safe migration is included.
- Do not add authentication, database, cloud sync, AI API, or new dependencies.
- Do not refactor unrelated code.
- Do not implement roadmap items outside docs/CURRENT_TASK.md.
- After implementation run npm run lint and npm test.
- Report the happy path, edge cases tested, files changed, and any remaining limitation.

The user is a Product Designer and beginner at coding. Explain technical decisions simply and show how to verify each result.
```
