import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempDisposableSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import pages from "../dist/server/pages.json" with { type: "json" };

for (const zoom of [2, 4]) {
  const profile = mkdtempDisposableSync(join(tmpdir(), "portfolio-zoom-"));
  try {
    const dir = join(profile.path, "Default");
    mkdirSync(dir);
    // Chromium stores default zoom as the exponent of a 1.2x step.
    writeFileSync(
      join(dir, "Preferences"),
      JSON.stringify({
        partition: {
          default_zoom_level: { x: Math.log(zoom) / Math.log(1.2) },
        },
      }),
    );
    const browser = await chromium.launchPersistentContext(profile.path, {
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
      viewport: null,
      args: ["--window-size=1280,1024"],
    });
    try {
      const page = browser.pages()[0];
      await page.emulateMedia({
        reducedMotion: "reduce",
        forcedColors: "active",
      });
      for (const path of Object.keys(pages)) {
        await page.goto(
          new URL(path, process.env.TEST_URL || "http://localhost:3000").href,
        );
        await page.locator(".crumbs").waitFor();
        await page.evaluate(() => document.fonts.ready);
        const layout = await page.evaluate(() => ({
          scale: devicePixelRatio,
          width: innerWidth,
          scroll: document.documentElement.scrollWidth,
          forced: matchMedia("(forced-colors: active)").matches,
        }));
        assert.equal(layout.scale, zoom);
        assert.ok(layout.forced);
        assert.ok(layout.scroll <= layout.width, path + " at " + zoom + "x");
      }
      console.log(
        "No horizontal overflow on",
        Object.keys(pages).length,
        "routes at",
        zoom + "x with forced colors.",
      );
    } finally {
      await browser.close();
    }
  } finally {
    profile.remove();
  }
}
