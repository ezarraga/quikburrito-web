# QuikBurrito web

> Branding-focused website for QuikBurrito, a restaurant running on Clover POS.

This repo is the home base for building the QuikBurrito website with AI help.
It holds what we know (knowledge), what we're building (modules), what we
haven't figured out yet (questions), and how work gets built and reviewed (build).

## Layout

| Path | What lives there |
|------|------------------|
| `CLAUDE.md` | Instructions the AI reads first, every session |
| `working-with-me.md` | How Elani likes to work and communicate |
| `people.md` | Who's involved and what they own |
| `notes.md` | Running log: dated notes, ideas, loose ends |
| `knowledge/` | Durable facts: product, brand, tech stack, glossary, decisions |
| `modules/` | One file per feature/area of the site (menu, ordering, checkout...) |
| `questions/` | Open questions waiting on an answer, and the answered archive |
| `app/`, `components/`, `content/`, `lib/` | The website itself |
| `build/` | The build process: plans, reviewer checklists, active and finished builds |

## How work flows

1. An idea or request lands in `notes.md` or `questions/`.
2. Once it's clear, it becomes (or updates) a module in `modules/`.
3. Building it follows `build/README.md`: plan → build → review → ship.
4. Anything learned along the way goes back into `knowledge/`.

## Getting started

```
npm install
npm run dev        # then open http://localhost:3000
```

Before a pull request: `npm test && npm run typecheck && npm run lint && npm run build`

To connect Clover or change where the Order buttons go, copy `.env.example` to
`.env.local` and fill it in. To run the site the way Cloudflare does: `npm run preview`

Hosting: Cloudflare. Steps are in `knowledge/go-live.md`.
