# Test checklist

## Existing happy path

- Open Idea Inbox; search and filter ideas.
- Create a project and idea with a selected template.
- Confirm template preview changes with template selection.
- Edit idea content, tags, project, and template responses.
- Select and score evaluation criteria; apply recommendation.
- Generate and copy the AI prompt.
- Create, duplicate, edit, and delete a custom template.
- Export and import valid workspace JSON.
- Reload and confirm data persists.

## Current-task happy path

- Open Projects and one project.
- Add an idea from inside that project.
- Choose a suggested template.
- Verify project and template are preselected.
- Create the idea and reach Idea Editor.
- Return and confirm it appears in the correct project.

## Critical edge cases

- Project with no ideas.
- No search results.
- Cancel New Idea modal.
- Missing project or template fallback.
- Mobile 375 px, tablet 768 px, desktop 1440 px.
- Reload after editing with no data loss.
