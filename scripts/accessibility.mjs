import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright";
import pages from "../dist/server/pages.json" with { type: "json" };

const axe = process.argv[2];
assert.ok(
  axe && existsSync(axe),
  "Pass the path to axe.min.js as the first argument",
);
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  for (const [width, height] of [
    [320, 256],
    [1440, 960],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width === 320,
      reducedMotion: "reduce",
    });
    for (const path of Object.keys(pages)) {
      const response = await page.goto(
        new URL(path, process.env.TEST_URL || "http://localhost:3000").href,
      );
      assert.equal(response.status(), 200, path);
      await page.locator(".crumbs").waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ path: axe });
      const { overflow, issues } = await page.evaluate(async () => {
        const report = await window.axe.run({
          runOnly: {
            type: "tag",
            values: [
              "wcag2a",
              "wcag2aa",
              "wcag21a",
              "wcag21aa",
              "wcag22aa",
              "best-practice",
            ],
          },
        });
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          issues: report.violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map((node) => node.target),
          })),
        };
      });
      console.log(width, path, JSON.stringify({ overflow, issues }));
      if (overflow || issues.length) process.exitCode = 1;
    }
    await page.close();
  }
} finally {
  await browser.close();
}
