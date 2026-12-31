import { chromium } from "playwright";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
for (const width of [1440, 390])
  test("Portfolio at " + width, async () => {
    const browser = await chromium.launch({
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    });
    try {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      page.setDefaultTimeout(4500);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(process.env.TEST_URL || "http://localhost:3000/");
      await page.locator(".boot").waitFor({ state: "hidden" });
      await page.evaluate(() => document.fonts.ready);
      await page.locator(".photo img").evaluate((i) => i.decode());
      await page.screenshot({ path: "/tmp/portfolio-" + width + ".png" });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.ok((await page.locator("#experience article").count()) >= 2);
      await page.locator(".photo").click();
      assert.equal(
        await page.locator(".photo").getAttribute("aria-pressed"),
        "true",
      );
      await page.getByText("Open terminal", { exact: false }).click();
      const input = page.locator("#cmd");
      async function run(s) {
        await input.fill(s);
        await input.press("Enter");
      }
      await page.getByRole("img", { name: "willos" }).waitFor();
      assert.match(await page.title(), /willos/);
      assert.match(await page.locator("form label").innerText(), /will@willos/);
      await run("banner");
      assert.match(await page.getByRole("log").innerText(), /██/);
      await run("skills");
      assert.doesNotMatch(
        await page.getByRole("log").innerText(),
        /scss|sass/i,
      );
      await run("experience");
      const log = page.getByRole("log");
      assert.match(
        await log.innerText(),
        /Senior Software Engineer @ Texas Precious Metals/,
      );
      await run("cd projects");
      await run("cat capyba-ui/README.md");
      assert.match(
        await log.innerText(),
        /github.com\/gmovillanueva\/capyba-ui/,
      );
      await run("coffee");
      await run("theme set dayTTF");
      await run("gui projects");
      await page.locator("#projects").waitFor();
      await page.getByRole("searchbox").fill("ruby");
      assert.ok((await page.locator(".projects article").count()) >= 1);
      await page.locator(".switch button").last().click();
      assert.match(await log.innerText(), /Caffeine/);
      await page.reload();
      await page.getByText(/Caffeine/).waitFor();
      await run("theme");
      assert.match(await log.innerText(), /Current theme: dayTTF/);
      await input.press("ArrowUp");
      assert.equal(await input.inputValue(), "theme");
      await run("clear");
      assert.equal(await log.innerText(), "");
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  });
