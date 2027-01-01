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
      assert.match(
        await page.locator(".photo img").evaluate((i) => i.currentSrc),
        /portrait\/will-(320|400)\.webp$/,
      );
      await page.screenshot({ path: "/tmp/portfolio-" + width + ".png" });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.ok((await page.locator("#experience article").count()) >= 2);
      await page.locator("#projects input").fill("harness");
      const harness = page.locator(".projects article");
      assert.equal(await harness.count(), 1);
      assert.equal(await harness.locator("h3").innerText(), "basdiacorp");
      await page.locator("#projects input").clear();
      await page.locator("#about summary").click();
      await page.getByText(/AWS ECS/).waitFor();
      const billing = page.locator("#experience details").first();
      await billing.locator("summary").click();
      const story = await billing.locator("p").innerText();
      assert.match(story, /dedicated column/);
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
      await input.click();
      assert(await input.evaluate((el) => document.activeElement === el));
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
        "Tracing a slow billing query\n" + story,
      );
      await run("cat notes/agents.txt");
      assert.match(await log.innerText(), /required field/);
      await run("project basdiacorp");
      assert.match(
        await log.locator("pre").last().innerText(),
        /modular harness for AI tools/,
      );
      await run("projects --featured");
      const featured = log.locator("pre").last();
      assert.equal(await featured.getByRole("link").count(), 5);
      assert.doesNotMatch(await featured.innerText(), /Capyba/i);
      for (const id of ["integration", "releases"]) {
        await run("project " + id);
        assert.equal(
          await log
            .locator("pre")
            .last()
            .getByRole("link")
            .getAttribute("href"),
          "/projects/" + id,
        );
      }
      await run("project billing");
      assert.equal(
        await log.locator("pre").last().getByRole("link").getAttribute("href"),
        "/projects/billing",
      );
      await run("cat projects/agents/README.md");
      assert.equal(
        await log.locator("pre").last().getByRole("link").getAttribute("href"),
        "/projects/agents",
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
      assert.equal(
        await page.getByLabel("Category").inputValue(),
        "Case studies",
      );
      await page.getByRole("button", { name: /Clear filters/ }).click();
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
      await page.getByRole("button", { name: "Command menu" }).click();
      await page.getByLabel("Find a project").fill("PostgreSQL");
      await page.locator("dialog .results a").click();
      await page.waitForURL("**/projects/billing");
      await page.getByText("Introduce page-only bug").click();
      const result = page.locator("output");
      assert.match(await result.innerText(), /missing \$90.00/);
      await page.locator(".experiment select").selectOption("12");
      assert.match(await result.innerText(), /False pass/);
      await page.getByText("Restore full calculation").click();
      assert.match(await result.innerText(), /Totals match/);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.locator('.more a[href="/projects/agents"]').click();
      await page.getByText("Remove label").click();
      assert.match(await result.innerText(), /fail — missing label/);
      await page.getByText("Restore label").click();
      assert.match(await result.innerText(), /pass — COFFEE/);
      await page.locator('.more a[href="/projects/willos"]').click();
      await page.getByText("Try the round trip").waitFor();
      await page.getByText("← All projects").click();
      await page.locator("#projects input").fill("Zustand");
      assert.equal(await page.locator(".featured a").count(), 1);
      assert.equal(await page.locator(".empty").isVisible(), false);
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

test("Career timeline, contextual switches, drafts and shell helpers", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const base = process.env.TEST_URL || "http://localhost:3000/";
    for (const width of [1280, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: 850 },
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(8000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(new URL("/gui#experience", base).href);
      const role = page.locator(".timeline h3 button").first();
      await role.click();
      await page.locator("#role-0").waitFor();
      assert.match(await role.innerText(), /Promotion/);
      await page.evaluate(() =>
        document.querySelector("#experience").scrollIntoView(),
      );
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: "/tmp/career-" + width + ".png" });
      const y = await page.evaluate(() => window.scrollY);
      const cli = page.locator(".switch button").last(),
        gui = page.locator(".switch button").first();
      const field = page.locator("#cmd");
      const log = page.getByRole("log");
      const last = log.locator("pre").last();
      async function run(s) {
        await field.fill(s);
        await field.press("Enter");
      }
      await cli.click();
      await log.getByText(/Senior Software Engineer @/).waitFor();
      await field.fill("cat ~/notes/");
      await gui.click();
      await page.locator("#role-0").waitFor();
      await page.waitForFunction(
        (pos) => Math.abs(window.scrollY - pos) < 4,
        y,
      );
      await page.evaluate(() =>
        document.querySelector("#projects").scrollIntoView(),
      );
      await cli.click();
      await page.waitForURL("**/cli?command=projects");
      await log.getByText(/Try project <name>/).waitFor();
      assert.equal(await field.inputValue(), "cat ~/notes/");
      await page.goBack();
      await page.locator("#projects").waitFor();
      await page.goForward();
      await field.waitFor();
      assert.equal(await field.inputValue(), "cat ~/notes/");
      await page.getByRole("button", { name: "Tab", exact: true }).click();
      await page.getByText("cat ~/notes/cloud.txt", { exact: true }).click();
      await field.press("Enter");
      assert.match(await last.innerText(), /daylight saving/);
      await field.fill("cat experience/texas-precious-metals-sen");
      await field.press("Tab");
      assert.equal(
        await field.inputValue(),
        "cat experience/texas-precious-metals-senior-software-engineer.txt",
      );
      await field.press("Enter");
      assert.match(await last.innerText(), /Senior Software Engineer/);
      await run("man grep");
      assert.match(await last.innerText(), /grep python/);
      await run("grep python skills.txt");
      assert.match(await last.innerText(), /Python/);
      await run("find agents");
      assert.match(await last.innerText(), /notes\/agents.txt/);
      await run("porjects");
      assert.match(await last.innerText(), /Did you mean projects/);
      await run("font 18");
      assert.equal(
        await last.evaluate((el) => getComputedStyle(el).fontSize),
        "18px",
      );
      for (const command of ["coffee", "matrix", "sl", "sudo rm -rf /"]) {
        await run(command);
        await page.locator(".effect").waitFor();
        if (command === "matrix")
          await page
            .getByRole("button", { name: "Close ×", exact: true })
            .click();
        else await field.press("Escape");
        await page.locator(".effect").waitFor({ state: "detached" });
      }
      await run("cat about.txt");
      assert.match(await last.innerText(), /I build software/);
      await run("open about");
      await page.waitForURL("**/gui#about");
      await page.locator("#about").waitFor();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
});

test("Portrait scans, shell breadcrumbs and Snake", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  const base = process.env.TEST_URL || "http://localhost:3000/";
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(8000);
    await page.goto(new URL("/gui", base).href);
    await page.locator(".boot").waitFor({ state: "hidden" });
    await page.locator(".photo").hover();
    await page.locator(".photo[data-ascii=true]").waitFor();
    await page.mouse.move(10, 10);
    await page.locator(".photo[data-ascii=false]").waitFor();
    await page.locator("#projects").evaluate((el) => el.scrollIntoView());
    await page.locator(".crumbs").getByText("projects").waitFor();
    await page.locator(".switch button").last().click();
    await page.locator(".mode-scan[data-ascii=true]").waitFor();
    await page.keyboard.press("Escape");
    const cmd = page.locator("#cmd");
    await cmd.fill("cd projects/billing");
    await cmd.press("Enter");
    await page
      .locator(".crumbs")
      .getByRole("button", { name: "projects" })
      .click();
    await page
      .locator(".crumbs [aria-current]")
      .getByText("projects")
      .waitFor();
    await cmd.fill("echo hello");
    await page.getByRole("button", { name: "snake", exact: true }).click();
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.locator(".snake-stats b").first().getByText("0010").waitFor();
    await page.keyboard.press("Space");
    await page
      .getByRole("dialog", { name: "willos Snake" })
      .getByRole("button", { name: "Resume" })
      .click();
    await page.getByRole("button", { name: "Try again" }).click();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Escape");
    await page.locator("#cmd:focus").waitFor();
    assert.equal(await cmd.inputValue(), "echo hello");
    await page.goto(new URL("/cli?game=snake", base).href);
    await page.locator(".snake-stats b").last().getByText("0010").waitFor();
    await page.keyboard.press("Escape");
    await page.waitForURL("**/cli");
    await page.locator("#cmd:focus").waitFor();

    const phone = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 750 },
      reducedMotion: "reduce",
    });
    phone.setDefaultTimeout(8000);
    await phone.goto(new URL("/gui", base).href);
    await phone.locator(".photo").tap();
    await phone.locator(".photo[data-ascii=true]").waitFor();
    await phone.locator(".switch button").last().tap();
    await phone.locator("#cmd").fill("snake");
    await phone.locator("#cmd").press("Enter");
    assert.equal(await phone.locator(".mode-scan").count(), 0);
    await phone.getByRole("button", { name: "Move up" }).tap();
    await phone.getByRole("button", { name: "Pause", exact: true }).tap();
    assert(
      await phone
        .locator(".snake")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await phone.getByRole("button", { name: "Exit Snake" }).tap();
    await phone.locator("#cmd:focus").waitFor();
  } finally {
    await browser.close();
  }
});
