# Module: Table QR ordering

- **Status:** planned
- **Owner:** Elani
- **Related builds:** none yet
- **Owner-facing plan:** https://claude.ai/artifact/C8Ut7QBP7VvsTbwm9hZuAU
- **Decision:** `knowledge/decisions/2026-12-10-table-qr-ordering.md`

## Purpose
Guests at a table scan a QR code, order and pay on their phone, and staff
bring the food to that table number.

## Requirements
- [ ] One QR code per numbered table (plus patio/counter if wanted)
- [ ] Orders reach the POS/kitchen as dine-in with the table number
- [ ] Branded table stands
- [ ] Dine-in menu hides items not offered at tables
- [ ] Staff trained on delivering by table number

## How it works (Clover facts, checked 2026-12-10)
- Built on **Clover Online Ordering** (must be enabled). Clover lists no setup
  or subscription fee for it. Needs a Station Solo, Station Duo, Mini or Flex
  connected to a printer; not available on Payments Plus or Register Lite plans.
- Each table's QR code is printed from the **Clover Dining** app on the device
  (select table > More > Print Menu QR Code). The code is tied to that table and
  labeled dine-in. Tips on that table go to the employee who printed the code.
- Two modes, one for **all** tables:
  - **Without Running Tabs (pay first):** order + pay, then it fires to the
    kitchen as a paid order; staff can't edit it. Works anywhere, incl. non-table.
  - **With Running Tabs:** guests send items to the kitchen, add more, pay at the
    end; orders show on the Clover Dining floor plan and staff can edit them.
    Table-only. Enable in dashboard: More > Clover Dining > Contactless Dining.
- Limits: each phone fires a separate ticket; guests can't split the bill
  themselves; no service charges or perks/promotions; tabs can't move tables or
  servers.
- Kill switch: dashboard > Settings > Online Ordering > Options > disable dine-in
  under Fulfillment Methods (menu stays viewable).
- Costs: Clover.com lists 2.3% + 10¢ in person, 3.5% + 10¢ typed-in; phone
  payments likely at the higher rate (confirm on the owner's statement). Clover.com
  full-service bundles all include "Contactless dining (QR-code order & pay)".
  Table stands estimated at ~$3-15 each (our estimate, not a quote).
- Recommended: start in **pay first** mode; soft launch on a few tables, then all.

Sources: Clover Help "Use Scan to Order for contactless service", "How Scan to
Order works", "Use the QR code for Scan to Order", "Scan to order FAQs",
"Print a Scan to Order code", "Enable Running Tabs"
(https://www.clover.com/en-US/help/...), clover.com/pos-systems/online-ordering,
clover.com/pricing/restaurant.

## Later phase
Branded flow on our site (`quikburrito.com/order?table=N`) via the Clover API.

## Open questions
See "Table QR ordering" items in `questions/open.md`.

## History
- 2026-12-10: Chose Clover Scan to Order; owner plan written and sent for info.
