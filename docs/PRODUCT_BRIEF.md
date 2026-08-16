# Product brief

## Product

**Working title:** Idea Workspace

**One-line concept:** A local-first workspace that helps a Product Designer turn raw ideas into structured product decisions and actionable build briefs.

**Product type:** Installable responsive web app / PWA.

## Target user

Primary user is a Product Designer who is strong in UX, analysis, and visual thinking but is still learning coding, technical architecture, and independent product release.

The user needs to:

- Capture ideas without losing them.
- Organize many ideas inside multiple projects.
- Develop each idea using structured design questions.
- Evaluate ideas with selectable criteria.
- Decide whether to Validate, Build now, Reject, or mark Released.
- Generate a clean prompt or brief to take into an external AI tool or Cursor.
- Avoid repeating product context and templates manually.

## Problem

Ideas are currently spread across conversations, notes, prompts, and Figma work. Each new session requires re-explaining context and frameworks. This creates interaction cost, inconsistent critique, lost decisions, and wasted AI tokens.

## Core value

The app stores structured context and repeated thinking frameworks. AI is not embedded. The app prepares focused outputs that can be copied to other tools only when needed.

## Core hierarchy

```text
Workspace
└── Projects
    └── Ideas
        ├── One selected template
        ├── Structured responses
        ├── Tags
        ├── Evaluation criteria and scores
        └── Decision stage
```

## Decision stages

- Validate
- Build now
- Reject
- Released

Keep the number of stages low. Detailed thinking belongs inside the idea template, not in a long workflow status system.

## Current MVP principles

- Local-first, single-user, offline-capable.
- Fixed time, variable scope.
- One small but complete core flow.
- No AI API; manual copy/paste only.
- No authentication or database until real need is proven.
- UX clarity and low interaction cost take priority over feature count.
- Use Vietnamese-English product language naturally.

## Success signal

The user can capture an idea, develop it through a template, evaluate it, reach a decision, and transfer a focused brief to Cursor without rewriting the same context.
