# Go live on Cloudflare

Checked against Cloudflare's docs on 2026-12-27. Dashboard labels can change.

## 1. Put a preview online
The preview gets a `workers.dev` address. Anyone with the link can open it, but it
asks search engines to stay away.

1. Merge the site's pull request into `main`.
2. Cloudflare dashboard > Storage & databases > R2 > Overview. Finish the sign-up,
   then create a bucket named exactly `quikburrito-web-cache`.
3. Workers & Pages > Create application > GitHub. Pick `quikburrito-web`.
   - Name: `quikburrito-web` (has to match `wrangler.jsonc`)
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
4. Save and Deploy.

## 2. Connect Clover
In the Worker: Settings > Variables and Secrets. Add `CLOVER_MERCHANT_ID` as text and
`CLOVER_API_TOKEN` as a **secret**. The menu switches to Clover within about 5 minutes.
Add the same two under Settings > Builds, so new deploys start with the Clover menu.

`NEXT_PUBLIC_ORDER_URL` is read when the site is built, so set it under Settings >
Builds and deploy again.

## 3. Launch
1. The restaurant approves prices, hours and wording.
2. Set `isPreview` to `false` in `content/site.ts` and merge.
3. In the Worker: Settings > Domains & Routes > Add > Custom Domain, then enter
   `quikburritoco.com`. If that name already has a CNAME record, it has to be removed first,
   so check what it's used for.

## Good to know
- If Clover stops answering, the site keeps showing the last good menu.
- `npm audit` lists 4 moderate issues in `terser`, a build tool that comes with the
  Cloudflare adapter. It isn't part of the pages customers load. Recheck on updates.
