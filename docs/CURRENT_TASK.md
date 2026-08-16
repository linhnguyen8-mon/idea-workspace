# Current task — Project Detail vertical slice

## Goal

Allow the user to open a project, see all ideas in that project, and create a new idea already assigned to that project.

## Problem

The Projects tab currently shows summary cards only. The user cannot enter a project workspace. The global New Idea flow requires selecting a project again, adding unnecessary interaction cost.

## Required flow

```text
Projects list
→ Open a project
→ Project Detail
→ Review project ideas and suggested templates
→ Click + Add idea
→ New Idea modal opens with project preselected
→ Choose template and preview its fields
→ Create idea
→ Open the new Idea Editor
```

## Project Detail requirements

- Back action to Projects.
- Project name, description, color, and idea count.
- Primary CTA: `+ Add idea`.
- Search ideas inside the project.
- Filter by stage.
- Card view consistent with Idea Inbox.
- Suggested templates section with 3–4 relevant templates.
- Clicking a suggested template opens New Idea with project and template preselected.
- Empty state for a project with no ideas.

## New Idea modal requirements

- Support optional preselected project ID and template ID.
- Keep the template preview already implemented.
- Created idea must be assigned to the correct project.

## Edge cases

- Project has no ideas or many ideas.
- Search returns no results.
- Selected project is missing.
- Custom template disappears before submission.
- User cancels; no idea is created.

## Acceptance criteria

- Clicking a project opens Project Detail.
- `+ Add idea` creates an idea in that project without manual reassignment.
- Suggested template selection updates the modal preview.
- Creating the idea opens Idea Editor.
- Back navigation preserves project context where practical.
- Existing Inbox, Template, Evaluation, Prompt, and Backup flows still work.
- Existing localStorage data remains readable.
- Desktop and mobile layouts remain usable.
- `npm run lint` and `npm test` pass.

## Do not include

- Database, authentication, cloud sync, AI API, or attachments.
- A new visual design system.
- Full application refactor.
