import { chromium } from "playwright";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

test("broken remote assets recover local thumbnails, logos and full-size links", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(12000);
    const url = new URL(
      "/gui",
      process.env.TEST_URL || "http://localhost:3000",
    );
    const missing = new Set();
    await page.route("https://images.ctfassets.net/**", (route) => {
      missing.add(new URL(route.request().url()).pathname);
      return route.abort();
    });
    // Replace the image paths in the rendered page and its loader data only.
    await page.route(url.href, async (route) => {
      const response = await route.fetch();
      const body = (await response.text())
        .replaceAll(
          "/images/archive/WilliamPortfolio.png",
          "https://images.ctfassets.net/project.png",
        )
        .replaceAll(
          "/images/archive/tam-logo.png",
          "https://images.ctfassets.net/logo.png",
        );
      await route.fulfill({ response, body });
    });
    await page.goto(url.href);
    for (const [selector, filename] of [
      [".timeline article:last-child img", "tam-logo.png"],
      [
        'a[aria-label="Open full image of Portfolio"] img',
        "WilliamPortfolio.png",
      ],
    ]) {
      const img = page.locator(selector);
      await img.scrollIntoViewIfNeeded();
      await page
        .locator('img[src="/images/archive/' + filename + '"]')
        .waitFor();
      await img.evaluate((node) => node.decode());
      assert.equal(await img.getAttribute("srcset"), null);
    }
    assert.equal(
      await page
        .locator('.archive-shot a[href="/images/archive/WilliamPortfolio.png"]')
        .count(),
      2,
    );
    assert.deepEqual(missing, new Set(["/project.png", "/logo.png"]));
  } finally {
    await browser.close();
  }
});
