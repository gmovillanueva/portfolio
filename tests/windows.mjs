import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";

for (const engine of [chromium, firefox, webkit]) {
  test(
    engine.name() + " · window controls, focus and terminal completion",
    async () => {
      const browser = await engine.launch(
        engine === chromium && existsSync("/usr/bin/chromium")
          ? { executablePath: "/usr/bin/chromium" }
          : {},
      );
      try {
        const page = await browser.newPage({
          viewport: { width: 1220, height: 920 },
          hasTouch: engine === chromium,
          reducedMotion: "reduce",
        });
        page.setDefaultTimeout(15000);
        const problems = [];
        page.on("pageerror", (e) => problems.push(e.message));
        const button = (name) =>
          page.getByRole("button", { name, exact: true });
        const base = process.env.TEST_URL || "http://localhost:3000";
        await page.goto(new URL("/gui", base).href);
        await page.evaluate(() => document.fonts.ready);
        await page.locator(".photo img").evaluate((img) => img.decode());
        await page.screenshot({
          path: "/tmp/window-" + engine.name() + ".png",
        });
        await page.locator(".skip").focus();
        await page.keyboard.press("Enter");
        await page.locator("main:focus").waitFor();
        await button("Minimize portrait").click();
        await button("Restore portrait").waitFor();
        assert.equal(await page.locator(".photo").count(), 0);
        await button("Restore portrait").click();
        await button("Expand portrait").click();
        await page.getByRole("dialog", { name: "Expanded portrait" }).waitFor();
        await page
          .getByRole("button", { name: /Toggle ASCII portrait/ })
          .press("Enter");
        await page.locator(".photo[data-ascii=true]").waitFor();
        await page.keyboard.press("Escape");
        await page.locator(".portrait-window .expand:focus").waitFor();
        await button("Close portrait").click();
        await button("↺ Reopen portrait").click();
        assert.equal(
          await page.locator(".photo").getAttribute("aria-pressed"),
          "true",
        );
        await page.setViewportSize({ width: 320, height: 720 });
        const subject = page.locator("#subject");
        await subject.fill("A draft worth keeping");
        if (engine === chromium) {
          const control = button("Expand mail");
          const box = await control.boundingBox();
          assert(box.width >= 44 && box.height >= 44);
          await control.tap();
        } else await button("Expand mail").click();
        await page.getByRole("dialog", { name: "Expanded mail" }).waitFor();
        await page.screenshot({ path: "/tmp/mail-" + engine.name() + ".png" });
        await button("Minimize mail").click();
        await button("Restore mail").click();
        await button("Close mail").click();
        await button("↺ Reopen mail").click();
        assert.equal(await subject.inputValue(), "A draft worth keeping");
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await page.locator(".switch button").last().click();
        const cmd = page.locator("#cmd");
        await cmd.fill("cat ~/notes/");
        await cmd.press("Tab");
        await page.getByRole("group", { name: "Completions" }).waitFor();
        await cmd.press("Tab");
        await page.waitForFunction(() => document.activeElement.id !== "cmd");
        await cmd.fill("journal checkout");
        await cmd.press("Enter");
        await page
          .getByRole("log", { name: "Terminal output" })
          .getByText(/callback that kept checking in/i)
          .waitFor();
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        assert.deepEqual(problems, []);
      } finally {
        await browser.close();
      }
    },
  );
}
