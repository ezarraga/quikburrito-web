# Notes

Running log. Newest entries on top. Date every entry (YYYY-MM-DD).
Anything that turns into a durable fact moves to `knowledge/`; anything
that needs an answer moves to `questions/open.md`.

---

## 2026-12-27 (online ordering, paused)
- Elani paused building to be part of the process. Don't continue until Elani answers.
- Draft pickup ordering page saved on branch `claude/project-thread-uvw8iu`, on top of the first-site branch. No pull request, nothing deployed, off unless `ORDERING_ENABLED=true`.
- Tried only against a stand-in for Clover (`npm run fake-clover`), never real Clover or its sandbox. Item choices and tax there are made up.
- Not done: small design fixes, build plan, module and decision files, `.env.example`, reviewers, Clover sandbox test.

## 2026-12-27
- Elani: finish the website. Sent the logo and the DoorDash link as the menu source.
- Built Home, Menu, Locations, About and Order pages, plus the Clover menu connection (tested against a fake Clover only).
- The full 39-item menu came from the ordering page on quikburritofountainhills.com. Address, phone and hours come from quikburritofountainhills.com.
- Elani owns quikburritoco.com on Cloudflare.
- Elani chose Cloudflare for hosting. The project now builds and runs in Cloudflare's local runtime; nothing is deployed.
- Elani: keep the online prices as they are for now.
- Elani: FOX Ordering is being dropped, so never link to it. Clover-hosted or native ordering is still open.
- Next: photos, Clover keys, hosting, then Sanity for staff editing.

## 2026-12-10
- Set up the project skeleton (build, knowledge, modules, questions + root files).
- Elani: QuikBurrito is a restaurant on Clover POS; site should be branding-focused, Chipotle-level polish. Moved to a GitHub repo.
- Ordering: still debated. Leaning native order flow on the site that calls the Clover API (more on-brand) vs. sending people to Clover Online Ordering.
- Next: settle ordering approach, fill in `people.md` and `working-with-me.md`.
