import { chromium } from "playwright";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

test("Personal gallery, tools and live willos session", async () => {
  const base = process.env.TEST_URL || "http://localhost:3000/";
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({
      reducedMotion: "reduce",
      viewport: { width: 1280, height: 920 },
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(new URL("/gui#personal", base).href);
    await page.evaluate(() => document.fonts.ready);
    const gallery = page.locator("#personal");
    assert.equal(await gallery.locator("article").count(), 4);
    await gallery.screenshot({ path: "/tmp/personal-projects.png" });
    await page.getByRole("searchbox").fill("PETSc");
    assert.equal(await gallery.locator("article").count(), 1);
    assert.match(await gallery.innerText(), /triangular mesh/);
    await page.locator('.uses-link[href="/uses"]').click();
    await page.waitForURL("**/uses");
    await page.locator(".uses").screenshot({ path: "/tmp/tools-page.png" });
    await page.locator(".switch button").last().click();
    const log = page.getByRole("log");
    await log.locator('a[href="/uses"]').waitFor();
    const input = page.locator("#cmd");
    async function run(s) {
      await input.fill(s);
      await input.press("Enter");
    }
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/uses");
    await page.locator(".switch button").last().click();
    await run("projects --personal");
    const listing = await log.locator("pre").last().innerText();
    assert.match(listing, /sharp-boids/);
    assert.match(listing, /2d-fem-solver/);
    assert.doesNotMatch(listing, /basdiacorp/);
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/gui#projects");
    await page.locator(".switch button").last().click();
    await run("uses");
    await run("clear");
    await run("sysinfo");
    const info = page.locator(".system-info");
    await info.screenshot({ path: "/tmp/willos-system.png" });
    const time = info.locator("dd").last();
    const initial = await time.innerText();
    await page.waitForFunction(
      (previous) =>
        document.querySelector(".system-info dl div:last-child dd")
          .textContent !== previous,
      initial,
    );
    await run("cd projects/sharp-boids");
    await info.getByText("~/projects/sharp-boids").waitFor();
    await run("font 18");
    await info.getByText(/18px/).waitFor();
    await run("neofetch");
    assert.equal(await info.count(), 1);
    await page.setViewportSize({ width: 390, height: 844 });
    await info.screenshot({ path: "/tmp/system-mobile.png" });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/uses");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
