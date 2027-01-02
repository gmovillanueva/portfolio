# Hosting and domain migration

## Free hosting options

**First preview candidate — Cloudflare Workers Free.** The adapter in `worker.mjs` serves the same in-memory page snapshots as Node. Cloudflare serves matching files from `dist/client` first. HTML requests, dynamic URLs and server functions invoke the Worker. GitHub activity still fetches after hydration. Mail defaults to local drafts.

| Host | Fit | Constraint |
| --- | --- | --- |
| [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/limits/) | Uses the optional Worker entry point. [Static file requests are free](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/). | 100,000 Worker requests per day and 10 ms CPU per HTTP request. Test query rendering and server functions on a real preview. Local elapsed time cannot establish deployed CPU usage. |
| [Render Free](https://render.com/docs/free) | Runs the existing Docker image with no adapter. | Sleeps after 15 idle minutes. Waking can take about a minute. Best for testing. |
| [Netlify Free](https://www.netlify.com/pricing/personal-vs-free/) | Supports previews. Needs a server integration. | 300 credits monthly. [Production deploys cost 15 credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/) plus ongoing usage charges against the balance. Sites pause at exhaustion. |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) | Free for a public repo with a static export. | Cannot run this app's server functions or on-demand rendering. |

Free hosting excludes domain renewal and optional email provider costs. No DNS records, account IDs or credentials are in the adapter. The default Node and Docker workflows remain supported.

## Rehearse a release

1. Check out the candidate revision. Use Node 24, `npm ci`, `npm run test:unit`, `npm run build` and `npm run benchmark:render`. Leave the canonical origin at `https://willnewton.tech`. Keep mail credentials and `REDIRECT_GUI` unset during the first preview.
2. Start the production server with `npm start`. For the optional Workers rehearsal, run these commands from the repo root instead. The dry run only packages files. Local mode uses the local Workers runtime.

   ```sh
   npx --yes wrangler@4.177.0 deploy --dry-run
   npx --yes wrangler@4.177.0 dev --local --ip 127.0.0.1 --port 3155
   ```

3. In another terminal set `TEST_URL` to that server or a candidate preview of the same revision. Use port 3000 for Node. Install the Playwright engines as described in the README.

   ```sh
   export TEST_URL=http://127.0.0.1:3155
   npm run verify:release
   node --test --test-concurrency=2 tests/*.mjs
   node scripts/zoom.mjs
   ```

   The release check follows local links from the generated pages, verifies fragment IDs, checks rendering modes and compares the downloaded PDF with Git. Run the [device checks](accessibility.md) too.
4. Before a public launch, choose the provider and confirm the résumé and employment dates. For Workers, use a separate preview with no production routes. Run the checks against its HTTPS address, inspect CPU and request limits for cold and warm requests, confirm GitHub activity or the labeled fallback, and verify no server secrets appear in the client. Stop if requests exceed free quotas or the preview fails. A local pass alone does not approve release.

## Cutover and rollback

1. Record both current host deployments, their revision IDs, DNS records, proxy settings, TTLs and certificates in a private release log. Keep both original services and certificates active. Check whether the chosen host requires moving DNS before attaching the domains. Treat a nameserver move as a separate change. Preserve existing mail, verification and unrelated DNS records.
2. Stage the exact tested revision. Lower relevant TTLs in advance where supported and wait out the previous TTL. Verify host ownership and certificate readiness. Leave the GUI redirect off. Move the apex first. Check TLS without skipping certificate validation, both interfaces, the résumé PDF and navigation. Preserve `/` as the GUI default with the remembered mode, plus `/cli` for explicit terminal links.
3. Once the apex is healthy, attach `gui.willnewton.tech` with valid HTTPS. Then set `REDIRECT_GUI=1` on that deployment and restart or redeploy. The shared handler returns a temporary, non-cacheable 307 for GET and HEAD. The old root goes to `/gui`, other paths and queries survive. Browsers carry fragments across the redirect. Workers may serve static asset paths directly. Proxies must pass the original hostname.
4. Verify the following against real hosts after authorization. Expect one redirect from the GUI root and a 200 from the apex. Open `https://gui.willnewton.tech/#projects` in a fresh browser and verify the Projects section. Check both desktop and phone layouts and make sure already-open tabs can still load assets.

   ```sh
   curl -fsSI 'https://gui.willnewton.tech/?theme=laserwave'
   curl -fsSIL --max-redirs 1 'https://gui.willnewton.tech/'
   TEST_URL=https://willnewton.tech npm run verify:release
   ```

5. Roll back immediately on TLS errors, redirect loops, broken routes, bad downloads or repeated quota failures. Disable `REDIRECT_GUI`, restore the previous GUI deployment and DNS first, then restore the apex deployment and DNS from the log. Purge stale HTML and redirects where applicable. Verify both original sites over HTTPS from a fresh browser and another network. Keep the candidate available during DNS propagation. Restore normal TTLs only after verification. Keep the old deployments available until the rollback path has been rehearsed and the owner approves retirement.
