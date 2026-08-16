# Data model

Storage key: `idea-workspace-v1`

```ts
type Stage = "validate" | "reject" | "build" | "released";

type Project = {
  id: string;
  name: string;
  description: string;
  color: string;
};

type Template = {
  id: string;
  name: string;
  description: string;
  fields: string[];
  system?: boolean;
};

type Idea = {
  id: string;
  projectId: string;
  title: string;
  oneLine: string;
  origin: string;
  templateId: string;
  responses: Record<string, string>;
  tags: string[];
  stage: Stage;
  selectedCriteria: string[];
  scores: Record<string, number>;
  updatedAt: string;
  createdAt: string;
};

type AppData = {
  projects: Project[];
  templates: Template[];
  ideas: Idea[];
};
```

## Compatibility rule

Do not rename current fields or change `idea-workspace-v1` during the current task. UI-only state such as active project, filters, modal, and selected view does not need persistence.

For a future persisted shape change:

1. Define a new version.
2. Migrate the old shape.
3. Preserve ideas and custom templates.
4. Test import/export with old and new data.

## Evaluation heuristic

- User selects criteria manually.
- Each criterion is scored 1–5 with equal weight.
- Average ≥ 4: Build now.
- Average ≥ 2.5 and < 4: Validate.
- Average < 2.5: Reject.

UI wording must not imply that this heuristic is objectively certain.
