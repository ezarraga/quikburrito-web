# Build: First full site

- **Date started:** 2026-12-27
- **Module(s):** `modules/website.md`
- **Status:** in review
- **Approved by:** Elani asked to finish the site on 2026-12-27; this plan was not reviewed separately

## Goal
A complete, on-brand site that can go live once the restaurant's details are in.

## Scope
- In: Home, Menu, Locations, About, Order, 404, Clover menu connection
- Out: online ordering, Sanity, table QR codes, food photos, hosting

## Plan
1. Set up Next.js and a single place for facts and copy.
2. Build the pages from the logo's colors.
3. Read the menu from Clover when keys are present, else use the starter menu.
4. Review and open a pull request.

## How we'll know it works
- [x] Every page loads with no sideways scroll at 320, 390 and 1440 px
- [x] Lint, type check, tests and production build pass
- [x] A build against a fake Clover shows its items, a sold-out label, and no hidden items
- [ ] The menu matches the real Clover account (needs keys)

## Log
- 2026-12-27: Built and self-reviewed.
- 2026-12-27: Added the full menu from the restaurant's ordering page.

## Review
Self-review by the AI that built it, using the checklists.

| Reviewer | Finding | Severity | Resolved? |
|----------|---------|----------|-----------|
| Accessibility | Focus outline was invisible on buttons | must fix | yes |
| Design | Restaurant name wrapped to two lines on phones | should fix | yes |
| Content | Order page said ordering is "coming soon" with no way to order | should fix | yes, now shows the phone number |
| Content | Prices are the online ones | should fix | accepted by Elani for now |
| Content | No allergen information | must fix | no, ask the restaurant |
| Content | Tagline and headings are ours, not the restaurant's | should fix | no, needs approval |
| Design (Elani) | Too cartoony; wants the feel of Chipotle or Someburros | must fix | homepage redone, other pages wait for Elani's review |
| Security | Clover token is read on the server only and never sent to the browser | nit | yes |
| Code | Clover code not yet run against a real account | should fix | no, needs keys |

## Ship notes
Not deployed. `isPreview` in `content/site.ts` shows the preview banner and hides the
site from search engines. Set it to `false` at launch.
