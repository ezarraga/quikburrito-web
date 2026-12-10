# Build process

Every real change goes through four steps. Small fixes (typos, copy tweaks)
can skip straight to Build + a quick self-review.

```
1. Plan  →  2. Build  →  3. Review  →  4. Ship
```

## 1. Plan
- Copy `templates/build-plan.md` to `active/YYYY-MM-DD-short-name.md`.
- Fill in the goal, the module(s) it touches, scope, and how we'll know it works.
- Elani approves the plan before building starts (unless she's said "just go").

## 2. Build
- Do the work in small steps. Log progress in the build file's "Log" section.
- If a question comes up that blocks you, add it to `questions/open.md` and
  note it in the build file.

## 3. Review
Run each reviewer that applies. A reviewer is a checklist in `reviewers/`;
an AI can play the reviewer by reading the checklist and the change,
then writing findings into the build file's "Review" section.

| Reviewer | Run when |
|----------|----------|
| `reviewers/code.md` | Any code change |
| `reviewers/design-ux.md` | Anything a customer sees |
| `reviewers/accessibility.md` | Any UI change |
| `reviewers/security.md` | Forms, accounts, payments, APIs, secrets |
| `reviewers/content.md` | Menu, prices, copy, images |

Each finding is marked **must fix**, **should fix**, or **nit**.
All "must fix" items are resolved before shipping.

## 4. Ship
- Merge / deploy.
- Update the module file in `modules/` (status, what changed).
- Move anything learned into `knowledge/`.
- Add a line to `notes.md`.
- Move the build file from `active/` to `done/`.
