import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync, readFileSync } from "node:fs";

const report = JSON.parse(readFileSync("src/billing-results.json", "utf8"));
test("Recorded benchmark preserves the fixture and reports medians", () => {
  assert.deepEqual(
    report.results.map((r) => r.size),
    [10000, 50000, 100000],
  );
  for (const row of report.results) {
    assert.equal(row.matches, row.size / 4);
    let cents = 0;
    for (let id = 1; id <= row.size; id++)
      if (id % 4 === 0) cents += 100 + ((id * 73) % 25000);
    assert.equal(row.cents, cents);
    row.samples.forEach((series, i) => {
      assert.equal(series.length, 10);
      const sorted = [...series].sort((a, b) => a - b);
      assert.equal(
        row.medians[i],
        Number(((sorted[4] + sorted[5]) / 2).toFixed(3)),
      );
    });
  }
});
test("Architecture diagrams, benchmark controls and recovered career history", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  const base = process.env.TEST_URL || "http://localhost:3000/";
  try {
    const page = await browser.newPage({
      viewport: { width: 1160, height: 1050 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const slug of [
      "billing",
      "agents",
      "willos",
      "workers",
      "storefront",
      "integration",
      "releases",
    ]) {
      await page.goto(
        new URL("/projects/" + slug + "#architecture", base).href,
      );
      await page.evaluate(() => document.fonts.ready);
      const nodes = page.locator(".flow button");
      assert.equal(await nodes.count(), 4);
      await nodes.nth(2).press("Enter");
      await page
        .locator(".flow [aria-pressed=true]")
        .filter({ hasText: await nodes.nth(2).textContent() })
        .waitFor();
      assert.equal(await page.locator(".flow .active").count(), 2);
      if (slug === "billing") {
        await page
          .locator(".architecture")
          .screenshot({ path: "/tmp/billing-architecture.png" });
        await page
          .locator("#benchmark")
          .screenshot({ path: "/tmp/benchmark-chart.png" });
        await page.setViewportSize({ width: 390, height: 844 });
        for (const [i, r] of report.results.entries()) {
          await page.locator("#benchmark button").nth(i).click();
          assert.deepEqual(
            await page.locator(".timing b").allTextContents(),
            r.medians.map((ms) => ms.toFixed(2) + " ms"),
          );
        }
        await page.locator("#benchmark summary").click();
        await page.getByText("npm run benchmark", { exact: false }).waitFor();
      }
      await nodes.first().click();
      assert.equal(await nodes.first().getAttribute("aria-pressed"), "true");
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await page.goto(new URL("/gui#projects", base).href);
    await page.locator(".diagram-entry").click();
    await page.locator(".explorer").waitFor();
    assert.equal(await page.locator(".explorer nav a").count(), 7);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ fullPage: true, path: "/tmp/gallery-mobile.png" });
    await page
      .locator(".explorer nav a")
      .filter({ hasText: "Workers" })
      .click();
    await page.locator(".sequence button").nth(2).press("Enter");
    await page.getByText(/Budget for sixteen/).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.setViewportSize({ width: 1300, height: 1000 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ fullPage: true, path: "/tmp/gallery-desktop.png" });
    await page.locator(".switch button").last().click();
    await page.locator('[role=log] a[href="/diagrams"]').waitFor();
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/diagrams?example=workers");
    await page.locator(".switch button").last().click();
    await page.locator("#cmd").fill("diagrams storefront");
    await page.locator("#cmd").press("Enter");
    await page
      .locator('[role=log] a[href="/diagrams?example=storefront"]')
      .click();
    await page.getByText("Read the case study →").click();
    await page.waitForURL("**/projects/storefront");
    await page.goto(new URL("/gui#experience", base).href);
    await page.getByText("Started Jun 2021", { exact: true }).waitFor();
    assert.equal((await page.locator(".timeline article").count()) >= 5, true);
    const images = page.locator('img[src^="/images/archive/"]');
    assert.equal(await images.count(), 6);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode());
    }
    await page.goto(new URL("/cli?command=experience", base).href);
    await page
      .getByRole("log")
      .getByText(/Jun 2016 – Jun 2018/)
      .waitFor();
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
