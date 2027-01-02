# Accessibility and phone checks

## Repeatable checks

Run `npm run test:unit` for palette contrast, then `npm run build` and `npm start`. With the production server running, use a second terminal for the browser checks.

```sh
node --test --test-concurrency=2 tests/accessibility.mjs tests/windows.mjs tests/legacy.mjs
node scripts/zoom.mjs
audit=$(mktemp -d)
npm install --prefix "$audit" --ignore-scripts --no-audit --no-fund axe-core@4.14.1
node scripts/accessibility.mjs "$audit/node_modules/axe-core/axe.min.js"
```

The optional scan loads axe from the temporary folder only in Playwright. Set `TEST_URL` to use another local server. Run this against the same revision as the local build.

- The scan visits the 15 built routes in Chromium with reduced motion, at 320 × 256 with touch emulation and 1440 × 960 with a mouse. It reports horizontal document overflow and axe violations on initial page states. A 320 CSS pixel viewport approximates reflow from 1280 pixels at 400% zoom.
- Browser tests check keyboard navigation from the menu to Projects, the skip link to the terminal, focus after panel interactions and 44 × 44 CSS pixel targets for selected touch controls. Short screens let the header scroll away so the prompt and page content have more room.
- Unit tests check text, muted labels and accent colors against base and panel backgrounds across all themes at 4.5:1. Graphics, gradients and focus indicators need visual inspection.

The Chromium zoom check uses disposable profiles with browser zoom set to 200% and 400% and forced colors emulated. It verifies the applied scale and checks all 15 routes for horizontal document overflow at each zoom level. Manual review is still needed for clipping inside components, focus visibility and system text scaling.

## Remaining manual checks

Record the device, browser, assistive technology, revision and any failures when testing.

1. On iOS Safari with VoiceOver and Android Chrome with TalkBack, navigate by headings, landmarks and links. Check that project links identify the project and terminal output is announced once. Confirm focus returns after closing the portrait, mail window and Snake.
2. On a physical phone, open willos, tap the prompt, type a command, rotate the device and dismiss the keyboard. Check the cursor, completions and output stay reachable. Try project filters and the contact subject field.
3. With desktop browser zoom at 200% and 400%, tab through the menus, gallery, diagrams, résumé and willos. Check focus remains visible. Repeat with enlarged system text and forced colors.
4. With a desktop screen reader, test keyboard-only mode switching and the return path from a study. Confirm the terminal log, status updates and controls make sense without seeing the layout.
