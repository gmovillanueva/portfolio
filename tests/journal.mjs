import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
const report = JSON.parse(readFileSync("src/billing-results.json", "utf8"));
test("Journal, talk controls, synthetic measurements and willos return paths", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const base = process.env.TEST_URL || "http://localhost:3000";
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(new URL("/gui#experience", base).href);
    // The section breadcrumb is set after hydration and initial hash scrolling.
    await page
      .locator(".crumbs [aria-current]")
      .getByText("experience")
      .waitFor();
    await page.locator('#experience a[href="/journal"]').click();
    await page.waitForURL("**/journal");
    await page.locator('a[href="/journal?entry=checkout"]').click();
    const body = await page.locator(".journal article p").first().innerText();
    const cli = page.locator(".switch button").last(),
      gui = page.locator(".switch button").first();
    await cli.click();
    await page.locator('[role=log] a[href="/journal"]').waitFor();
    await page.locator("#cmd").fill("journal checkout");
    await page.locator("#cmd").press("Enter");
    assert(
      (await page.locator("[role=log] pre").last().innerText()).includes(body),
    );
    await gui.click();
    await page.waitForURL("**/journal?entry=checkout");
    await page.getByText("← All entries").click();
    await page.locator('.journal a[href="/talk"]').click();
    await page.getByText("Next →").click();
    await page.waitForURL("**/talk?slide=2");
    await page.keyboard.press("ArrowRight");
    await page.waitForURL("**/talk?slide=3");
    await page.keyboard.press("ArrowRight");
    await page.locator(".deck table").waitFor();
    assert.deepEqual(
      await page.locator(".deck td").allTextContents(),
      report.results.flatMap((r) => r.medians.map((n) => n.toFixed(2))),
    );
    await page.locator(".deck summary").click();
    await page.getByText(/separate experiment/).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.screenshot({ fullPage: true, path: "/tmp/talk-mobile.png" });
    await cli.click();
    await page.locator('[role=log] a[href="/talk"]').waitFor();
    await gui.click();
    await page.waitForURL("**/talk?slide=4");
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.getByText("Next →").click();
    await page.getByText("Restart").click();
    await page.waitForURL("**/talk?slide=1");
    await page.screenshot({ fullPage: true, path: "/tmp/talk-desktop.png" });
    await page.getByText("Explore the benchmark and SQL →").click();
    await page.locator("#benchmark").waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
