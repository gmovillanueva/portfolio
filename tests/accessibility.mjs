import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright";

test("touch controls, keyboard section navigation and short-screen reflow", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 320, height: 640 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15000);
    const url = (path) =>
      new URL(path, process.env.TEST_URL || "http://localhost:3000").href;
    const checkTargets = async (selector) => {
      const targets = await page.locator(selector).evaluateAll((nodes) =>
        nodes
          .map((node) => {
            const { width, height } = node.getBoundingClientRect();
            return { label: node.textContent, width, height };
          })
          .filter((t) => t.width && t.height),
      );
      assert.ok(targets.length);
      for (const target of targets)
        assert.ok(
          target.width >= 44 && target.height >= 44,
          JSON.stringify(target),
        );
    };
    await page.goto(url("/gui"));
    await page.locator(".crumbs").waitFor();
    await checkTargets(
      ".crumbs a, .keys, .switch button, .projects article > div > a",
    );
    await page.getByRole("button", { name: "Command menu" }).press("Enter");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Projects/ })
      .press("Enter");
    await page.locator("#projects:focus").waitFor();
    await page.keyboard.press("Tab");
    await page.locator(".diagram-entry:focus").waitFor();
    await page.goto(url("/cli"));
    await page
      .getByRole("heading", { level: 1, name: /willos terminal/ })
      .waitFor();
    await checkTargets(".crumbs button, .launchers button");
    const command = page.getByRole("textbox", { name: "Terminal command" });
    assert.ok(
      await command.evaluate(
        (el) => parseFloat(getComputedStyle(el).fontSize) >= 16,
      ),
    );
    assert.equal(
      await command.evaluate((el) => document.activeElement === el),
      false,
    );
    await page.locator(".skip").press("Enter");
    await page.locator("#cmd:focus").waitFor();
    await page.setViewportSize({ width: 320, height: 256 });
    for (const path of ["/cli", "/gui", "/projects/billing"]) {
      await page.goto(url(path));
      await page.locator(".crumbs").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert.ok(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            getComputedStyle(document.querySelector("header")).position ===
              "static",
        ),
        path,
      );
    }
  } finally {
    await browser.close();
  }
});
