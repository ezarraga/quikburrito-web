# CLAUDE.md

Instructions for any AI assistant working in this repo. Read this first.

## Start of every session

1. Read `working-with-me.md` (how Elani wants to work).
2. Skim `notes.md` (latest entries at the top) for recent context.
3. Read the `knowledge/` files relevant to the task.
4. If the task touches a feature, read its file in `modules/`.
5. Check `questions/open.md` so you don't re-ask something already pending.

## Rules

- **Don't guess on product decisions.** If something is unclear, add it to
  `questions/open.md` and ask, rather than inventing an answer.
- **Write things down.** New facts go in `knowledge/`; decisions get a file in
  `knowledge/decisions/`; progress goes in `notes.md`.
- **Follow the build process** in `build/README.md` for any real change:
  plan first, build, then run the reviewers before calling it done.
- **Keep it small.** Prefer small, reviewable changes over big rewrites.
- **No secrets in the repo.** Keys and passwords go in `.env` (git-ignored).
- **Say what you did.** End each session with a short dated entry in `notes.md`.

## Project basics

- Product: see `knowledge/product.md`
- Tech stack: see `knowledge/tech-stack.md`
- Words we use: see `knowledge/glossary.md`
