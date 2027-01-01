# Rendering and tooling decisions

## Keep server rendering

The root loader embeds portfolio data in every page, including the journal and résumé. With the current one-hour server cache, the first request after expiry can pick up a published change. A static build would need a reliable publish **and unpublish** trigger, regeneration, cache invalidation and a recovery path for failed builds. Revisit that trade-off if measured server time becomes a bottleneck or the editorial pages stop sharing the portfolio loader.

### Repeat the experiment

Use Node 24 and run `npm ci`, `npm run build` and `npm run benchmark:render`. The script replaces Contentful with an in-process fixture and writes temporary HTML outside the build. It doesn't read production credentials or change the served site.

One local run on Node 24.22.3 generated and verified 15 pages in 607 ms after the Vite build. Each path in the sitemap plus `/gui` received two warm-up requests and 20 measured requests per strategy. The script alternates which strategy goes first and reads each response to completion.

| In-process Hono handler | Samples | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| TanStack Start with warm content cache | 300 | 8.00 ms | 25.33 ms |
| HTML read from disk | 300 | 1.74 ms | 12.29 ms |

These timings cover local request handling. Network transit, CDN caching, real CMS latency, browser hydration and cold starts are outside the measurement. The static handler serves exact snapshots from the built server. It models prerendering without enabling it in Vite. Timings vary by host and are informational.

The script changes a project title, advances the clock past cache expiry and checks the serialized content on every route. All server responses picked up the new title. Every static file retained the old title until regenerated. This checks fresh requests only. An already open tab has its own router cache.

## Keep the current tools

| Choice | Reason and trigger for a change |
| --- | --- |
| Router loaders and server caches over TanStack Query | The root loader shares Contentful data across routes. GitHub activity has one client consumer and its server cache already coalesces requests. Query would help if multiple independent views needed the same paginated data, background refetches or mutation invalidation. Keep Zustand for interface and session state. |
| Plain CSS over Tailwind CSS v4 | The 43 terminal themes supply runtime custom properties. Tailwind utilities can reference those variables, but converting existing selectors adds build configuration and markup churn. Revisit utilities if repeated layouts become hard to keep consistent. |
| Native transitions over Motion | CSS handles the entrance, cursor and loading effects with a shared reduced-motion rule. Consider Motion for coordinated layout or gesture animations that would otherwise need custom tracking. |
| Prettier over Biome | Biome combines linting and formatting. Prettier already formats the project. Revisit if adopting a linter, first checking the diff on TSX, CSS and JSON and excluding generated files. |
| npm over pnpm | pnpm's shared store is useful across multiple packages. This single app uses npm ci and package-lock.json in both Docker and GitHub Actions. Revisit if the repo becomes a workspace or installation time becomes a measured issue. |
