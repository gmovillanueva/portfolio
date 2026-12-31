# William Newton’s portfolio

One Next.js application with a graphical portfolio and an interactive terminal. The first visit opens the GUI. The home page remembers the mode selected with the switch. Direct links to /gui and /cli always open the requested interface.

## Run locally

Use Node 24 and npm. Run `npm ci` and `npm run dev`, then visit http://localhost:3000. For a production build, run `npm run build` and `npm start`.

Run `npm test` with the app running on port 3000. The tests use system Chromium at /usr/bin/chromium or Playwright’s Chromium installation (`npx playwright install chromium`).

## Explore

- Press Ctrl or Cmd + K for navigation and themes. Ctrl or Cmd + Shift + L switches modes.
- Click the portrait to alternate between the original photo and ASCII art.
- The startup screen runs once per tab. Escape skips it. Reduced motion skips animations.
- Try `help`, `tree`, `cd projects`, `ls`, `cat capyba-ui/README.md`, and `gui experience`. The filesystem is simulated. No commands run on the host.
- Terminal output and command history stay in session storage. Theme and mode preferences use local storage.

## Content

Edit app/content.ts, app/projects.json and app/skills.json for the local content. Texas Precious Metals roles appear newest first. Dates and responsibilities are pending confirmation.

To include the original Contentful project images and previous experience, set CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN in .env.local or the deployment environment before building. Use the delivery token. Never commit credentials. The server reads the projects and experience content types from the original GUI space, revalidates hourly and uses local entries if unavailable. See app/load.ts for field mappings.

The portrait, wing logo and favicon come from [gui_portfolio](https://github.com/gmovillanueva/gui_portfolio). The ASCII artwork, themes and local project and skill lists come from [terminal_portfolio](https://github.com/gmovillanueva/terminal_portfolio).

## Development

Track completed work, open ideas and release checks in the [roadmap](ROADMAP.md). The GUI and willos use plain CSS and shared theme variables. Run `banner name` in willos to see the original William Newton banner.

Use [Conventional Commits](https://www.conventionalcommits.org/) with a short, imperative description, such as `feat(terminal): add path completion` or `docs(roadmap): record accessibility checks`. Keep commit messages and trailers free of tool branding.
