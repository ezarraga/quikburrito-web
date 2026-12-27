# Module: Website pages

- **Status:** building
- **Owner:** Elani
- **Related builds:** `build/active/2026-12-27-first-site.md`

## Purpose
Show off the brand, and get a hungry customer to the menu, the address or an order quickly.

## Requirements
- [x] Home, Menu, Locations, About, Order
- [x] Full menu
- [x] Prices: online prices kept for now (Elani, 2026-12-27)
- [ ] Food photos
- [ ] Staff can edit photos, hours and copy (Sanity)
- [ ] Online ordering

## How it works
Facts and copy live in `content/site.ts`. The menu comes from `lib/menu.ts`, which
reads Clover when its keys are set and `content/starter-menu.ts` otherwise. If Clover
stops answering, the live site keeps its last good menu.

## Open questions
See the 2026-12-27 items in `questions/open.md`.

## History
- 2026-12-27: First version built.
