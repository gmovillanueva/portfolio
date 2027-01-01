import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright";

test("Original terminal commands, theme inspection, interrupts and compact menu", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(12000);
    await page.goto(
      new URL("/cli", process.env.TEST_URL || "http://localhost:3000").href,
    );
    const cmd = page.locator("#cmd"),
      log = page.getByRole("log"),
      last = log.locator("pre").last();
    await page.locator("#cmd:focus").waitFor();
    await page.getByText("A wild user has appeared!").waitFor();
    async function run(s) {
      await cmd.fill(s);
      await cmd.press("Enter");
    }
    await run("help");
    const help = await last.innerText();
    for (const name of [
      "about",
      "banner",
      "clear",
      "contact",
      "echo",
      "github",
      "gui",
      "help",
      "projects",
      "skills",
      "theme",
      "whoami",
    ])
      assert.match(help, new RegExp("^" + name + "\\b", "m"));
    await run("theme ls");
    assert.match(await last.innerText(), /laserwave +Laserwave/);
    await run("theme info arthur");
    assert.match(await last.innerText(), /Color_16/);
    await run("theme info");
    assert.match(await last.innerText(), /Laserwave/);
    await run("theme info constructor");
    assert.match(await last.innerText(), /List palettes/);
    await cmd.fill("gui");
    await cmd.press("Control+c");
    assert.equal(await cmd.inputValue(), "");
    assert.match(await log.innerText(), /\^C/);
    await cmd.fill("echo testing");
    await cmd.press("Control+l");
    assert.equal(await log.innerText(), "");
    assert.equal(await cmd.inputValue(), "echo testing");
    await cmd.press("Enter");
    assert.equal(await last.innerText(), "testing");
    await run("whoami");
    assert.match(await last.innerText(), /Who are you/);
    await run("banner name");
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 840 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        String(width),
      );
      assert(
        await page
          .locator(".name-art")
          .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        String(width),
      );
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Command menu" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /About/ })
      .click();
    await page.waitForURL("**/gui#about");
  } finally {
    await browser.close();
  }
});
