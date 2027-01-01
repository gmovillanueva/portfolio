# William Newton’s portfolio

One server-rendered TanStack Start application with a graphical portfolio and an interactive terminal. The first visit opens the GUI. The home page remembers the mode selected with the switch. Direct links to /gui and /cli always open the requested interface.

## Run locally

Use Node 24.5 or later in the Node 24 series and npm. Run `npm ci` and `npm run dev`, then visit http://localhost:3000. For a production build, run `npm run build` and `npm start`.

The portrait and mail windows have close, minimize and expand buttons. Use Escape to exit an expanded window. Reopening a window keeps the selected portrait style and email subject within the current session. In willos, Tab shows completions and another Tab moves focus out of the input.

Run `npm test` with the app running on port 3000. Install the three browser engines with `npx playwright install --with-deps chromium firefox webkit`. The full suite uses Chromium, with additional window and keyboard coverage in Firefox and WebKit. Run `node --test tests/windows.mjs` for those cross-browser checks alone.

The production server uses Node and Hono to serve Vite assets and pass requests to TanStack Start. Set HOST and PORT to override the default bind address and port. Run `npm run typecheck` for a standalone TypeScript check. Set TEST_URL when running the browser suite against another local port.

## Self-host with Docker

Use Docker with BuildKit. Run these commands from the repository root.

```sh
docker build -t portfolio:local .
./scripts/check-container.sh portfolio:local
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges -p 127.0.0.1:3000:3000 portfolio:local
```

Visit http://localhost:3000/gui or http://localhost:3000/cli. The optional check starts a disposable container with no external network and probes the HTML routes, sitemap, portrait and PDF from inside it. The image runs as the Node user and checks `/robots.txt` for readiness. Changing `PORT` requires updating the container side of the port mapping too.

For a different canonical origin, pass `--build-arg VITE_SITE_URL=https://your-domain.example` to the build. To use Contentful, pass `--env-file .env.local` to the run command before the image name. Keep that file limited to runtime settings. The build context excludes environment files and Git history. For a corporate registry proxy, Docker supports `--build-arg HTTPS_PROXY` and the install step accepts a trusted public CA bundle via `--secret id=ca,src=/path/to/ca.pem`.

## Checks and release assets

Run `npm run test:unit` for Vitest. The GitHub Actions workflow uses Node 24, installs locked dependencies, runs Vitest, builds and type-checks the application, then runs the browser and HTTP checks against the production server. It runs on pull requests and pushes to main with read-only repository access.

The canonical origin defaults to `https://willnewton.tech`. Set `VITE_SITE_URL` to a public origin before building to override it. The homepage and `/gui` share one canonical URL. Theme, game and command parameters stay out of canonical URLs and the sitemap. The server serves `/robots.txt` and `/sitemap.xml` from the same configuration as the page metadata.

- Regenerate the five portrait sizes with `npm run images` after replacing public/images/heroimage.webp.
- Run `npm run cards` with Chromium installed after changing a title, portrait, domain or branding. The script renders 1200 × 630 cards from the route data and local assets.
- Commit the generated files under public/images and rebuild. The HTTP tests verify each canonical route and card. Verify external link previews again after the production domain cutover.

## Architecture

- TanStack Router generates src/routeTree.gen.ts from src/routes. Edit the route files and run the dev server or build to refresh the generated tree.
- The root route loads portfolio data through a server function. The persistent layout contains the boot screen, navigation and command palette.
- Zustand manages GUI preferences and the terminal session. The router owns the active interface. Zod validates deep links, saved terminal sessions and Contentful responses.
- The original portrait stays in public/images. The browser picks a responsive WebP derivative. Contentful thumbnails load on demand and full-size gallery links preserve the original URL.

## Contact and résumé

At `/gui#contact`, the optional subject lives in memory until a reload. Enter or “Open email draft” passes it to the visitor’s mail app. The portfolio has no mail submission endpoint.

Visit `/resume` or run `resume` in willos. Try `cat ~/resume.txt`, `open ~/resume.pdf` or `resume --download`. The shared link `/cli?command=resume` only displays the résumé.

After editing src/resume.ts, skills or contact details, run `node scripts/resume.mjs` against the updated local dev server. It prints the résumé to public/resume.pdf with Chromium. Check the page count and links, then rebuild to include the new file in dist/client.

## Project archive and GitHub activity

At `/gui#projects`, combine a text search with category, technology and language. The count includes case studies. The GUI and willos share the current selection in memory. Switching to the terminal from Projects shows the current matches. Entering a new `projects` command replaces the selection. Run `projects` alone or choose Clear filters to reset it.

- `projects --personal --tech react --language typescript`
- `projects --category case-studies --language python`
- `projects --language c++ --tech petsc`

Open `/gui#activity`, visit `/cli?command=activity` or run `activity`. GitHub’s public event stream may lag. The server reads up to 100 public events for gmovillanueva, then shows up to five distinct pushes, opened or merged pull requests and published releases. Pushes link to the head commit and show its subject when available. No token is required. The dev and start scripts honor the host’s HTTP proxy configuration.

Requests share a 15-minute cache per server process and a four-second timeout across the feed and commit metadata requests. After a failure the server reuses the last successful result and retries on the next request after five minutes. With no usable history the interface labels a curated set of portfolio commits. GitHub loads separately from the portfolio content.

## Explore

See the [original portfolio comparison](docs/comparison/README.md) for desktop and mobile screenshots and a feature inventory. In willos, run `theme ls`, `theme info laserwave` or `banner name`. With the prompt focused, Ctrl+L clears the output and Ctrl+C cancels an unselected draft. Select text first to copy it.

- Open `/uses` or run `uses` or `cat ~/uses.txt` for the tools and workflows in src/uses.ts. Switching to willos from this page runs `uses`.
- Run `sysinfo` or `neofetch` to inspect the active willos session. The latest panel follows directory, theme and font changes and shows page uptime. It reads no host or hardware information.
- Visit `/gui#personal` or run `projects --personal` to explore personal builds. The `personal` flag in src/projects.json controls inclusion. For matching project names, the local description and technology list take priority and a Contentful image takes precedence over the decorative illustration.

- Read `/journal` or run `journal checkout` in willos. Add entries in `src/journal.ts` with a stable ID and a related study.
- Open `/talk` or run `talk` in willos for the five-minute billing walkthrough. Use the left and right arrows or the slide controls, expand speaker notes as needed and share the current slide URL. Slide four reads the same synthetic measurements as the interactive benchmark.
- Explore `/diagrams` or run `diagrams workers` in willos. Select a node to inspect it and share the URL to link to the current example.
- Read the case studies at `/projects/storefront`, `/projects/workers`, `/projects/willos`, `/projects/releases`, `/projects/integration`, `/projects/billing` and `/projects/agents`. Run `projects --featured`, `project billing` or `cat projects/agents/README.md` for their links in willos.
- The gallery, command menu and terminal share the featured entries in src/studies.ts. The billing and contract demos use fictional data and run in the browser.

- Try `/cli?command=experience`, `/cli?command=neofetch` or `/gui?theme=laserwave`. URL commands are limited to the read-only list in src/routes/cli.tsx.
- Press Ctrl or Cmd + K for navigation and themes. Ctrl or Cmd + Shift + L switches modes.
- Hover over the portrait to preview the original ASCII artwork. Click, tap or press Enter to pin it or switch back. Switching modes plays a short scan that respects reduced motion.
- The breadcrumb tracks the visible section, case study or shell directory. Select a parent directory to move up in willos.
- Run `snake` or visit `/cli?game=snake`. Use arrows, WASD, swipes or the direction buttons to collect pink bytes. Space pauses or resumes. Escape returns to the prompt. Your best score stays in this browser.
- The startup screen runs once per tab. Escape skips it. Reduced motion skips animations.
- Open “Engineering decisions” under Experience, or try `notes`, `notes billing` and `cat notes/agents.txt` in willos. Both interfaces read the same stories in src/content.ts.
- Try `help`, `tree`, `cd projects`, `ls`, `cat capyba-ui/README.md`, and `gui experience`. The filesystem is simulated. No commands run on the host.
- Switch to the CLI from a section or case study to see the corresponding command. Switch back to restore your place. Draft input and expanded panels stay in memory during navigation. Terminal output and history stay in session storage. Theme, font size and mode preferences use local storage.
- Try `man grep`, `find agents`, `grep python skills.txt`, `ls ~/experience` and `font 18`. Tab completes commands, arguments and paths. On mobile, tap Tab and select a suggestion.
- Try `coffee`, `sl` or `matrix`. Escape and the Close button dismiss the effects. All file operations are simulated.

## Rendering benchmark

Run `npm run build` and `npm run benchmark:render` to compare server responses with static snapshots and test a simulated CMS update. See [measurements and framework decisions](docs/framework.md).

## Architecture diagrams and billing benchmark

Each case study has a keyboard-accessible diagram at `#architecture`. Select a node to follow its connections and read the explanation. The billing chart at `/projects/billing#benchmark` displays a recorded run. The database engine is a development dependency and stays out of the visitor’s download.

With Node 24, run `npm ci` and `npm run benchmark`. No database server, credentials or employer data are needed. To replace the displayed measurements deliberately, run `npm run benchmark -- --write`, inspect src/billing-results.json, run the tests and rebuild.

The script uses an in-memory PGlite instance. For each dataset it creates a fresh unindexed table with deterministic invoice amounts, JSONB documents and a stored generated region. Every fourth invoice matches. An independent JavaScript calculation checks the result count and total in cents for both queries. After two warmups per query, ten pairs run in alternating order. The chart reports median PostgreSQL execution time from `EXPLAIN (ANALYZE, TIMING OFF, FORMAT JSON)`. Results vary with host load and WebAssembly performance. This experiment isolates the warm scan and filter cost. It does not estimate cold storage reads, migration cost, production savings or end-to-end latency.

## Content

Edit src/content.ts, src/projects.json and src/skills.json for the local content. Texas Precious Metals roles appear newest first. Dates and responsibilities are pending confirmation. When available, Contentful startDate, endDate and currentlyHere fields populate both the timeline and the virtual experience files.

The January 29, 2024 GUI snapshot supplies the [earlier roles](https://github.com/gmovillanueva/gui_portfolio/blob/87ea0d6e9ede53f5c35e79741fce75db88670b39/src/api/cache/contentful/experienceSanitized.json) and [project image references](https://github.com/gmovillanueva/gui_portfolio/blob/87ea0d6e9ede53f5c35e79741fce75db88670b39/src/api/cache/contentful/projectsSanitized.json). The original five files are in public/images/archive. The senior Lykkå role was current at the time of the snapshot, so only its start date is displayed. The snapshot predates the Texas Precious Metals entries.

To refresh experience and images from Contentful, set CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN in .env.local or the deployment environment before starting the server. Use the delivery token. Never commit credentials. Projects and experience refresh independently each hour. After an error, the server keeps the last usable collection in memory and retries on the next request after one minute. A successful empty response removes CMS-only entries. A cold start without Contentful uses the checked-in archive. Remote logos and screenshots that fail to load use a matching local image when available. CMS-only assets still need to be archived manually to survive a cold start offline. See src/content.server.ts for field mappings.

The portrait, wing logo and favicon come from [gui_portfolio](https://github.com/gmovillanueva/gui_portfolio). The ASCII artwork, themes and local project and skill lists come from [terminal_portfolio](https://github.com/gmovillanueva/terminal_portfolio).

## Development

Track completed work, open ideas and release checks in the [roadmap](ROADMAP.md). The GUI and willos use plain CSS and shared theme variables. Run `banner name` in willos to see the original William Newton banner.

Use [Conventional Commits](https://www.conventionalcommits.org/) with a short, imperative description, such as `feat(terminal): add path completion` or `docs(roadmap): record accessibility checks`. Keep commit messages and trailers free of tool branding.
