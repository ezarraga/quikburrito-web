# Tech stack

_Working choices, waiting on Elani's confirmation. Record each choice in `decisions/` and summarize it here._

| Area | Choice | Why / decision link |
|------|--------|---------------------|
| Framework | Next.js 16 (App Router, TypeScript) | `decisions/2026-12-27-tech-stack.md` |
| Styling | Plain CSS in `app/globals.css`, brand colors as variables | Small site, no extra tooling |
| Hosting | Undecided: Cloudflare (recommended) or Vercel Pro | `decisions/2026-12-27-tech-stack.md` |
| POS | **Clover** (restaurant's existing system) | Given |
| Payments / ordering | _Undecided, leaning: native order flow on our site that calls the Clover API_ | see questions/open.md |
| Menu data | Clover inventory API (`lib/clover.ts`), refreshed every 5 minutes. `content/starter-menu.ts` until keys exist | `decisions/2026-12-27-tech-stack.md` |
| Staff editing | Sanity CMS (planned, not built). Until then `content/site.ts` | `decisions/2026-12-27-tech-stack.md` |

## Conventions
- `app/` pages, `components/` shared pieces, `content/` facts and copy, `lib/` data loading.
- Unknown facts are `null` in `content/site.ts` and show as "coming soon". Never invent them.
- Every Order button uses `orderUrl` in `content/site.ts`.
- Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
