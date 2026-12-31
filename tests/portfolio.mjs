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
      page.setDefaultTimeout(10000);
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
      await page.locator("#about summary").click();
      await page.getByText(/AWS ECS/).waitFor();
      const billing = page.locator("#experience details").first();
      await billing.locator("summary").click();
      const story = await billing.locator("p").innerText();
      assert.match(story, /pennies/);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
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
      await run("notes");
      assert.match(await log.innerText(), /billing —/);
      await run("notes billing");
      assert.equal(
        await log.locator("pre").last().innerText(),
        "Why is this table so slow?\n" + story,
      );
      await run("cat notes/agents.txt");
      assert.match(await log.innerText(), /two repos/);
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

test("Server rendering, safe deep links and browser navigation", async () => {
  const base = process.env.TEST_URL || "http://localhost:3000/";
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const gui = await page.request.get(new URL("/gui", base).href);
    assert.equal(gui.status(), 200);
    assert.match(await gui.text(), /Texas Precious Metals/);
    const response = await page.goto(
      new URL("/cli?command=experience&theme=dayTTF", base).href,
    );
    assert.match(await response.text(), /Welcome to willos/);
    const log = page.getByRole("log");
    await log.getByText(/Texas Precious Metals/).waitFor();
    assert.equal(await page.locator("select").inputValue(), "dayTTF");
    await page.goto(new URL("/cli?command=clear", base).href);
    await log.getByText(/Texas Precious Metals/).waitFor();
    assert.doesNotMatch(await log.innerText(), /❯ clear/);
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/gui");
    await page.getByRole("searchbox").fill("ruby");
    await page.goBack();
    await page.locator("#cmd").waitFor();
    await page.goForward();
    await page.getByRole("searchbox").waitFor();
    assert.equal(await page.getByRole("searchbox").inputValue(), "ruby");
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
