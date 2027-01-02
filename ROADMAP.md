# William Newton portfolio and willos roadmap

The GUI and the willos terminal share one TanStack Start application. Keep both original repositories untouched. Preserve the Laserwave palette, wing logo, JetBrains Mono, portrait, ASCII artwork, accent borders and conversational tone. Use plain CSS and custom properties for styling.

Check an item when the feature is in main and its behavior has been verified. Link the implementing commit or PR when closing a task. Leave partial work open and note what remains. Each phase lists a check to run before moving on.

[Career timeline, navigation and terminal commands](https://github.com/gmovillanueva/portfolio/commit/b275f2f6ff91f65c2a215a059009813c4e94c480a85c1ffa27deb6d7a6abd6a6) · [Startup and shell effects](https://github.com/gmovillanueva/portfolio/commit/edb42f88826c960e0a3de2d93c689ce281a21263b46bacecc9b3e5bdfc1ff15d) · [Portrait scans, animated breadcrumbs and Snake](https://github.com/gmovillanueva/portfolio/commit/977580033ae712cd5d67b45531f00761798aa28d9f2b8a647d0bf1af3483d9ae) · [Contact prompt and résumé](https://github.com/gmovillanueva/portfolio/commit/3333f47f3d1a2aedf7c1d94f8998d62caeec75ad6e63606ac777250fecaec106) · [Tools, personal projects and system information](https://github.com/gmovillanueva/portfolio/commit/42a48467799476cb0191f4c3a983a1f062de02ad9c0a21e840c25b5055bd55ec)

## 1. Foundation and identity

- [x] Combine the React interfaces in a TypeScript project with one shared data model.
- [x] Provide direct /gui and /cli routes, GUI on first visit, a remembered mode at /, a visible switch and a gui command.
- [x] Add keyboard switching, a command palette and shared theme selection. Preserve the terminal themes and Laserwave default.
- [x] Carry over the original logo, portrait, ASCII artwork, typography and colors. Add a portrait toggle, particles, cursor and entrance motion.
- [x] Use plain CSS. Remove SCSS from the shared skills listing.
- [x] Brand the boot prompt, CLI header, page title, welcome message, banner, shell prompts and neofetch output as willos. Keep the original name banner available through `banner name`.
- [x] Compare both interfaces with local renders of the original repositories. [Desktop and phone captures and inventory](docs/comparison/README.md) · [GUI and willos updates](https://github.com/gmovillanueva/portfolio/commit/61e8cbd00e386f6eb8b4c49cf365a573c5482ef835dc8ce8f99b898458d23ca1). Live domains were inaccessible from the comparison environment.

**Check** that the GUI and CLI both work from a fresh tab, retain the selected theme after switching and preserve readable colors across every theme.

### Framework and tooling decisions

[Migration and browser tests](https://github.com/gmovillanueva/portfolio/commit/832c391df75e6f7570e7cf4da14bcb7aea1206dcd60510a32f7537bc625aa30a)

- [x] Migrate from Next.js to TanStack Start, TanStack Router and Vite. Keep the layout mounted when switching between /gui and /cli and render the portfolio on the server.
- [x] Use Zustand for the active theme, portrait, project filter and terminal session. Keep URL navigation in the router.
- [x] Validate saved sessions and URL inputs with Zod. Support shareable links such as /cli?command=neofetch and /gui?theme=laserwave. Only allow read-only commands from links.
- [x] Compare the original Vite and Next.js apps with the combined app at `/projects/willos`. Cover routing, server rendering, image delivery and hosting trade-offs.

Revisit Astro if the site becomes primarily static editorial content.

- [x] [Prerender all 15 public pages](https://github.com/gmovillanueva/portfolio/commit/635288cb7dcac032122c2cf1556afd87be7827fc66ffb9ce0d9f149d9160c3db) during the build. Render query links on demand and compare both handlers in CI.
- [x] Evaluate TanStack Query. Keep shared content modules and the GitHub activity cache while GitHub activity has one client consumer.
- [x] Review Tailwind CSS v4, Motion, Biome and pnpm. Keep plain CSS, native transitions, Prettier and npm.
- [x] Add [self-hosted Docker packaging](https://github.com/gmovillanueva/portfolio/commit/b7238d7798fcb5e97aa5f54138cc773bcb226d3bb9bbc69f70c5a878a0953d0c) and verify both modes and assets with no external network, a read-only filesystem and a non-root user.

[Benchmark and tooling decisions](docs/framework.md) · [Implementation](https://github.com/gmovillanueva/portfolio/commit/c1fe852161c7cc2e9769b2fa663aa3b4fb179e6c0072c766f3230073b0a97e6e)

## 2. Content and career history

- [x] Show Texas Precious Metals roles in both modes, with Senior Software Engineer above Software Engineer.
- [x] Share the same Git-tracked projects and experience across the GUI and willos.
- [x] [Remove the external content service](https://github.com/gmovillanueva/portfolio/commit/635288cb7dcac032122c2cf1556afd87be7827fc66ffb9ce0d9f149d9160c3db) and its credentials from the app. Publish content changes by building and deploying the Git revision.
- [ ] Confirm employment history and the split of responsibilities by role. The archived timeline covers Texas A&M (Jun 2016 – Jun 2018) and Lykkå Village (Jun 2018, promotion Jun 2021). Confirm the Lykkå end date, Texas Precious Metals start and promotion dates, and whether the senior role is current.
- [x] Build a Git-inspired career timeline with expandable positions and visible progression between the Texas Precious Metals roles.
- [x] Update the introduction and biography, group the toolbox by topic and share short engineering stories between Experience and the willos `notes` command.
- [x] Show current learning and development tools at `/uses`, personal projects at `/gui#personal` and live willos session information via `sysinfo` or `neofetch`. Keep the main toolbox short.
- [x] Extend the synthetic invoice demo at `/projects/billing#benchmark` with a reproducible PostgreSQL comparison, raw samples and independent correctness checks.
- [x] Prepare the [five-minute billing talk](https://github.com/gmovillanueva/portfolio/commit/673d843461c88642bb88d147842e333d7bfd82293271f7166eaa3689e4be1ce5) at `/talk` with speaker notes and the synthetic benchmark. Run `talk` in willos.
- [ ] Get Will’s final approval on the [revised résumé](https://github.com/gmovillanueva/portfolio/commit/a0ffe652108077be6192d884101d0c345b4934d6228d0eed5a7d628b917c9c89). The web page, willos and one-page tagged PDF include the synthetic verification result. Update all three after confirming the dates.
- [x] [Verify the checked-in archive](https://github.com/gmovillanueva/portfolio/commit/635288cb7dcac032122c2cf1556afd87be7827fc66ffb9ce0d9f149d9160c3db) against the known January 2024 snapshot. Tests cover all five roles, two archived logos, three project screenshots and the résumé PDF. Later edits outside Git remain unverified.

- [x] Share a [mail composer](https://github.com/gmovillanueva/portfolio/commit/1279b32be38966838f6274488dde22d5f744b46c5968c881f84e3958d7639217) between `/gui#contact` and `mail` in willos. Keep direct email available. The optional server function validates input, filters spam and announces submission results. [Server sending](README.md#optional-server-sending) stays disabled without credentials. Automated tests use a fake provider. Verify inbox delivery separately if enabled.

**Check** that a single content update appears after a rebuild in both interfaces and that a disconnected server still has useful projects and experience.

[Architecture diagrams, billing benchmark and archived experience](https://github.com/gmovillanueva/portfolio/commit/de87bdeee932dd20f5de2375aa9463445a9723938ffb07c6e01e26ec9074b84c)

## 3. Project showcase

[Case studies and browser tests](https://github.com/gmovillanueva/portfolio/commit/7901511bbbbc3156bec2c76c7735c7d139ba1db209c54c0250bb229139a4cbe3) · [Archive filters and public GitHub activity](https://github.com/gmovillanueva/portfolio/commit/61a88eafa1dbd75767272792584798b8cdfad6998ccff9f93fe2017c41f47e42)

- [x] Provide a searchable GUI gallery, technology labels, links and matching CLI project listings.
- [x] Publish studies on storefront compatibility, worker capacity, willos, AWS releases, integration architecture, billing and agent verification at stable `/projects/{slug}` URLs with decisions, checks, results and interactive examples. Link to public source where available.
- [x] Restore captioned original screenshots with accessible full-size links in the gallery and add interactive architecture diagrams to all seven case studies. Browse them at `/diagrams` or run `diagrams` in willos.
- [x] Combine category, technology and language filters with project search and share selections between the GUI and willos. Source review completed for the showcase. Included sharp_boids with credit to Craig Reynolds for the model and 2D_FEM_Solver as a mesh and discretization project. Revisit react_puzzles after the starter app changes and recolor_deep once it has source.
- [x] Add featured filtering in `projects --featured`, project search in the command palette and case study links in `project <name>` and virtual README files.
- [x] Show public GitHub activity in the GUI and willos with cached results, failure recovery and labeled fallback commits.
- [x] Add an [engineering journal](https://github.com/gmovillanueva/portfolio/commit/673d843461c88642bb88d147842e333d7bfd82293271f7166eaa3689e4be1ce5) at `/journal` and share entries with the willos `journal` command.

**Check** that adding one project populates the gallery, archive, case study, palette, terminal and virtual filesystem without duplicate data entry.

## 4. Switching, startup and GUI polish

- [x] Add a skippable startup screen once per tab and respect reduced motion.
- [x] Remember GUI scroll position on switching and terminal history within a tab.
- [x] Map active sections to commands and back. Switching from Projects should display the project listing, then return to the same location. Preserve drafts and test browser Back and Forward.
- [x] Add animated path breadcrumbs and a portrait hover preview with tap and keyboard equivalents.
- [x] Add a contact section with a live email subject prompt, copyable address and résumé link.
- [x] Refine startup and loading screens with mode-specific sequences and real loading states for slow routes. Keep skip controls and avoid delaying repeat visits.
- [x] Animate the portrait to ASCII and back during switches. Keep the outer frame stable and transitions interruptible, under one second and optional.
- [x] Add [window controls](https://github.com/gmovillanueva/portfolio/commit/c89a7ce0b29fde305018d4a902c7431f627a2d5bd209aa027445ac7ac6957085) to the portrait and mail panels. Support closing, reopening, minimizing and expanding with keyboard focus restoration.

**Check** with keyboard, touch and reduced motion. Rapid mode changes should preserve focus and never strand visitors behind a loader.

## 5. Terminal and Easter eggs

- [x] Support basic command completion, arrow-key history, clickable links, quick commands and session restoration.
- [x] Provide help, about, skills, experience, projects, project, contact, github, gui, theme, clear, history, echo, banner, whoami and neofetch.
- [x] Simulate ls, cd, pwd, cat and tree entirely in the browser.
- [x] Include coffee, cowsay, vim and `sudo hire will` surprises.
- [x] Expose `~/resume.txt` and `~/resume.pdf` in the virtual filesystem. Final content review is tracked above. The experience files and socials, uname, date, uptime, man, which, open, find and grep commands are available.
- [x] Add argument and path completion, tappable suggestions, typo correction hints, command highlighting, manual pages, adjustable font size and a mobile Tab key.
- [x] Animate the coffee cup. Add a Matrix-style rain toggle, an ASCII train for sl and a harmless simulated panic for the pretend deletion command.
- [x] Build a playable terminal Snake game with keyboard and touch controls. Give every interactive effect an obvious exit and respect reduced motion.

**Check** that commands only read simulated data, unknown input fails gracefully and games restore the previous prompt and history.

## 6. Quality and release

[Responsive images, search metadata and tests](https://github.com/gmovillanueva/portfolio/commit/671afd0d14f5933d658d351185a117ad2802145e39cad834d9c851a5208a2048) · [GitHub Actions checks](https://github.com/gmovillanueva/portfolio/commit/7c89421262adcfbe577773a1b655d44b39da394b85e3280400473714556040e0)

- [x] Add Chromium tests for desktop and mobile covering mode changes, portrait toggle, projects, experience, themes, terminal commands and reloads.
- [x] Cover the original terminal banner and prompt focus in Chromium. Add Vitest coverage for parsing, filesystem traversal, theme mapping and local content assets. Configure type checks, tests and production builds in GitHub Actions.
- [ ] Finish the [manual accessibility and device checks](docs/accessibility.md) on physical phones and with screen readers and system text scaling. [Chromium zoom and forced colors](https://github.com/gmovillanueva/portfolio/commit/fd9ddceed20ed4b68dd1c1705cd1d01ef1d538e43a65c278a990e0ddddef91d9) passed reflow checks on all 15 pages at 200% and 400%. Inspect focus visibility and clipping manually.
- [x] Generate five responsive portrait variants, compare them with the original and verify local thumbnails and full-size links.
- [x] Review image sizes, particles, fonts and route bundles. Group the particles into six animated layers, preload the regular font and add search metadata, a sitemap, canonical URLs and seven social cards.
- [ ] Choose a host and verify an HTTPS preview before production. [Cloudflare Workers Free and Node](docs/release.md) passed local route, internal link and résumé checks. Compare deployed CPU and quota usage before committing to a plan. Vercel remains an option.
- [x] [Plan and locally rehearse a reversible domain cutover](https://github.com/gmovillanueva/portfolio/commit/dadf42315db604f6cf7c16cb2c559e24bf9fc7cea1afd15f8fab929aee40dffa). The [release guide](docs/release.md) covers the opt-in GUI redirect, legacy links, TLS verification and rollback. Live DNS, HTTPS and redirect checks remain launch gates. Keep the original deployments online until verified.

**Check** the release candidate against the original sites, record any remaining gaps here and verify both entry points after deployment.
