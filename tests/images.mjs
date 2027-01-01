import { chromium } from "playwright";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

test("local project thumbnails, logos and full-size links work without remote images", async () => {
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
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === url.origin
        ? route.continue()
        : route.abort(),
    );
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
    await page.route("**/images/archive/*", (route) => route.abort());
    await page.reload();
    await page
      .locator('img[src^="/images/archive/"]')
      .evaluateAll((nodes) => nodes.forEach((img) => (img.loading = "eager")));
    await page.locator(".crumbs").waitFor();
    await page
      .locator(".timeline article:last-child img")
      .waitFor({ state: "detached" });
    await page
      .locator('a[aria-label="Open full image of Portfolio"]')
      .waitFor({ state: "detached" });
  } finally {
    await browser.close();
  }
});
