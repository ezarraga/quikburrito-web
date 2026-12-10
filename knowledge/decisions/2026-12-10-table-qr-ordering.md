# Decision: Table QR ordering uses Clover Scan to Order

- **Date:** 2026-12-10
- **Decided by:** Elani (owner sign-off pending)
- **Status:** accepted (pending owner sign-off)

## Context
QuikBurrito wants guests to order from their table by scanning a QR code,
with orders reaching the POS and kitchen tagged with the table number.

## Options considered
1. Clover Online Ordering's built-in dine-in **Scan to Order**: one QR code
   per numbered table, printed from the Clover Dining app.
2. A branded flow on our website (`quikburrito.com/order?table=N`) that
   places orders through the Clover API.

## Decision
Option 1 now. Option 2 is a possible later phase once the website is live.

## Why
Runs on the Clover setup the restaurant already has, has no setup or
subscription fee, and can launch in days. We give up a fully branded
ordering page for now; the menu, tables and kitchen flow carry over to
option 2 later.

See `modules/table-qr-ordering.md` for details, and the owner plan doc:
https://claude.ai/artifact/C8Ut7QBP7VvsTbwm9hZuAU
