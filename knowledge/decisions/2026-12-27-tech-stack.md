# Decision: Next.js, Clover for the menu, a CMS for the rest

- **Date:** 2026-12-27
- **Decided by:** Claude's recommendation; Elani asked for staff editing and Clover compatibility
- **Status:** proposed (used as the working assumption, not yet confirmed by Elani)

## Context
Staff need to edit the site, and it must work with Clover above all.

## Options considered
1. Next.js on Vercel, with or without a CMS such as Sanity
2. Astro
3. Webflow, Framer, Squarespace or Wix

## Decision
Next.js. Clover owns menu items, prices and sold-out status. Sanity will
own photos, hours, promos and copy, in a later build.

## Hosting update (2026-12-27)
Vercel's free plan is for personal or non-commercial use only, so the restaurant would
need the paid plan. Elani already has the domain, quikburritoco.com, on Cloudflare, which
can also run Next.js. Elani chose Cloudflare the same day; see `2026-12-27-hosting.md`.

## Why
Staff update the menu once, on the POS. A server-side framework keeps the Clover
token private and leaves room for ordering on our own pages. We give up the
drag-and-drop editing of a site builder.
