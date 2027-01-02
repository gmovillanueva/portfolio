# Rendering and tooling decisions

## Prerender public pages and render shared parameters on demand

Portfolio content now changes with a Git revision. A single build produces the HTML, JavaScript and local images together. Deploy the whole build and restart the Node process to publish edits. Redeploy a previous build to roll back. No runtime content refresh is needed.

After Vite and type checking, `scripts/prerender.mjs` renders the sitemap routes and `/gui` through TanStack Start. The build fails on missing pages or incomplete HTML. Hono loads `dist/server/pages.json` once and serves exact page paths with `X-Render-Mode: prerender` and `Cache-Control: no-cache` so browsers revalidate across deployments. Hashed assets retain immutable caching.

Search parameters bypass the snapshot so command, game, filter and theme links keep their route validation. React still hydrates both interfaces. GitHub activity loads separately with a server cache and checked-in highlights during outages. Dynamic requests require a server runtime. The Node and optional Workers entry points share the same prerendered responses.

### Repeat the experiment

Use Node 24 and run `npm ci`, `npm run build` and `npm run benchmark:render`. The benchmark checks route titles, the rendering header and query bypass. It alternates the two handlers for each route, discards two warm-up rounds and measures 20 rounds per route through complete response reads.

One local Node 24.22.3 build generated 15 pages in 400 ms after compilation. The combined JSON file was 316,114 bytes.

| In-process Hono handler | Samples | Median | 95th percentile |
| --- | ---: | ---: | ---: |
| TanStack Start per request | 300 | 4.11 ms | 11.58 ms |
| Production prerender handler | 300 | 0.25 ms | 0.89 ms |

Network transit, browser hydration and process startup are outside this measurement. CI checks correctness without timing thresholds.

## Keep the current tools

| Choice | Reason and trigger for a change |
| --- | --- |
| Shared modules and server caching over TanStack Query | Both views import the same local data. GitHub activity has one client consumer and its server cache already coalesces requests. Query would help if multiple independent views needed the same paginated data, background refetches or mutation invalidation. Keep Zustand for interface and session state. |
| Plain CSS over Tailwind CSS v4 | The 43 terminal themes supply runtime custom properties. Tailwind utilities can reference those variables, but converting existing selectors adds build configuration and markup churn. Revisit utilities if repeated layouts become hard to keep consistent. |
| Native transitions over Motion | CSS handles the entrance, cursor and loading effects with a shared reduced-motion rule. Consider Motion for coordinated layout or gesture animations that would otherwise need custom tracking. |
| Prettier over Biome | Biome combines linting and formatting. Prettier already formats the project. Revisit if adopting a linter, first checking the diff on TSX, CSS and JSON and excluding generated files. |
| npm over pnpm | pnpm's shared store is useful across multiple packages. This single app uses npm ci and package-lock.json in both Docker and GitHub Actions. Revisit if the repo becomes a workspace or installation time becomes a measured issue. |
