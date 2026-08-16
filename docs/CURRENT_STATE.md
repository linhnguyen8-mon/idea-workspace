# Current application state

## Implemented

- Idea Inbox dashboard and recently edited card view.
- Search ideas by title, description, origin, and tags.
- Filter by stage and tag.
- Create multiple projects and see project summaries.
- Create ideas and assign each to one project.
- Preview the selected template structure before creating an idea.
- Develop an idea using one selected structured template.
- Edit idea title, one-line concept, project, tags, origin, and responses.
- Select evaluation criteria from 15 options and score each 1–5.
- Recommend Validate, Build now, or Reject from the average score.
- Generate a structured AI prompt and copy it manually.
- Create, duplicate, edit, and delete custom templates.
- Export/import the full workspace as JSON.
- Reset demo data with confirmation.
- Autosave to browser localStorage.
- Responsive desktop/mobile layout and installable PWA support.

## Built-in templates

1. Quick Idea Capture
2. Design Question
3. Issue → Solution → Expected Result
4. Problem Statement
5. Hypothesis
6. UX Critique
7. Competitor Analysis
8. Experiment / Validation
9. Idea Brief
10. MVP Scope
11. Technical Plan
12. Release & Learning

## Not implemented yet

- Full Project Detail view.
- Adding an idea directly inside a specific project.
- Suggested templates inside Project Detail.
- Evidence attachments, screenshots, PDFs, or external files.
- Project-specific Cursor export bundle.
- Version history and undo.
- Cross-device sync or collaboration.
- AI API, automatic research, authentication, or database persistence.

## Technical shape

- React 19 + TypeScript.
- Vinext/Vite runtime.
- Tailwind installed; interface mainly uses custom CSS.
- React state persisted to localStorage.
- Main UI and logic in `app/page.tsx`.
- Visual system in `app/globals.css`.

## Known constraints

- Browser data is isolated per browser/device.
- Clearing site storage removes data unless JSON backup exists.
- Score recommendation is a simple heuristic, not an objective prediction.
- One idea uses one template at a time.
