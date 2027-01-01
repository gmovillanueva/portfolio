# The two original portfolios and the unified app

Open a capture at its native width to compare the same viewport across versions. The middle column is the [unified app before this pass](https://github.com/gmovillanueva/portfolio/commit/98215bf61c09b64bf75ca7d2f7d82557e5d07100681db9c54e964b11c9152e42).

| View | Original | Before polish | After polish |
| --- | --- | --- | --- |
| GUI · desktop | [1440 × 960](original-gui-1440.png) | [1440 × 960](before-gui-1440.png) | [1440 × 960](after-gui-1440.png) |
| GUI · phone | [390 × 844](original-gui-390.png) | [390 × 844](before-gui-390.png) | [390 × 844](after-gui-390.png) |
| Terminal · desktop | [1440 × 960](original-cli-1440.png) | [1440 × 960](before-cli-1440.png) | [1440 × 960](after-cli-1440.png) |
| Terminal · phone | [390 × 844](original-cli-390.png) | [390 × 844](before-cli-390.png) | [390 × 844](after-cli-390.png) |

## What the captures show

Chromium rendered the first viewport at 1× with reduced motion and fresh browser storage. The original domains returned proxy errors from the test environment. The original captures come from local builds of the [GUI](https://github.com/gmovillanueva/gui_portfolio/tree/ee49d180fa259b022b11c3ef6a71402979bb2e33) and [terminal](https://github.com/gmovillanueva/terminal_portfolio/tree/7bcc9a49783fd6de5cfa2e843203ac5c2c7a29ed). They establish a source baseline. Production-only CMS changes and physical phone behavior remain unverified.

The temporary Next.js render used the [January 2024 public data cache](https://github.com/gmovillanueva/gui_portfolio/tree/87ea0d6e9ede53f5c35e79741fce75db88670b39/src/api/cache), local JetBrains Mono files and no Speed Insights. The terminal render used a temporary npm install to resolve platform packages missing from the old lockfile. The original visitor prompt displays the local hostname. Neither source repository was changed.

## GUI inventory

- The WebP portrait, favicon and three wing SVGs matched byte for byte. The unified site serves responsive portrait variants and draws the wing mark inline. The portrait moved from About to the first screen, where it can switch to ASCII.
- The numbered About, Experience, Projects and Contact anchors remain. The original mobile hamburger now has a visible Menu label and opens the shared keyboard palette. The header stays available while scrolling.
- The original peach highlight and pink numbers return alongside the yellow frame and mint prompts. The introduction retains the corrected name, current role and direct project and terminal actions. The story about curiosity in 2003 returns to About.
- The historical snapshot has three roles, two employer logos and three project screenshots. The local archive covers those assets. The old employer cards linked directly to external sites, including a development host. The current cards expand in place. Old development URLs are intentionally excluded.

## Terminal inventory

All twelve registered commands remain available. The terminal used the same Laserwave default in the original source. Its theme definitions match apart from the type import path. The unified app adjusts low-contrast text on some alternate themes.

| Original behavior | Current behavior |
| --- | --- |
| `about`, `skills`, `projects` | Shared profile, grouped toolbox and searchable projects. Capyba-UI, Portfolio, The DooList and CHI_TECH remain. The original SCSS listing stays retired. |
| `contact`, `github` | LinkedIn and GitHub remain, alongside email and résumé access. |
| `banner`, `whoami`, `echo` | The original name and portrait ASCII are unchanged. Use `banner name` for the name artwork. The default banner is willos. The visitor greeting and the original whoami question return. |
| `help`, `clear`, `theme` | Help describes commands. Ctrl+L clears output and preserves the draft. Ctrl+C cancels unselected input. `theme ls`, `theme info [name]` and `theme set <name>` work. Theme info reports the source palette. |
| `gui` | Switches inside the same app, preserving the session. |
| Terminal SVG | Restored as the CLI switch icon. The shared browser tab retains the wing favicon. |

## Test inventory

The original GUI had no automated test suite. The original terminal had three active tests for rendering, the startup banner and input focus. A second banner example was commented out. The unified suite checks these behaviors in Chromium and exercises mode changes, session state, keyboard access and narrow layouts. Desktop autofocus remains. Touch devices avoid opening the software keyboard on arrival.

Run `node --test tests/legacy.mjs tests/portfolio.mjs tests/windows.mjs` against the running production build. The legacy checks cover command discovery, theme inspection, cancel and clear shortcuts, prompt focus, the original name banner at five widths and mobile navigation. Screenshot comparisons are manual.
