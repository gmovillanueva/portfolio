import { test } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { activityCache, publicItems } from "../src/activity.server.ts";
import { choices, parseFilters, matches } from "../src/archive.ts";

const push = {
  public: true,
  actor: { login: "gmovillanueva" },
  repo: { name: "gmovillanueva/portfolio" },
  type: "PushEvent",
  created_at: "2026-09-01T10:00:00Z",
  payload: { head: "a".repeat(64) },
};
test("Activity validates public events and orders distinct links", () => {
  const pr = {
    ...push,
    type: "PullRequestEvent",
    payload: { number: 3, action: "opened" },
    created_at: "2026-09-02T10:00:00Z",
  };
  const release = {
    ...push,
    type: "ReleaseEvent",
    payload: { action: "published", release: { tag_name: "v2.1" } },
  };
  const items = publicItems([
    push,
    pr,
    pr,
    release,
    { ...push, public: false, payload: { head: "b".repeat(40) } },
    { ...push, repo: { name: "org/.." } },
    { ...push, type: "WatchEvent" },
  ]);
  assert.deepEqual(
    items.map((x) => x.label),
    ["Opened PR #3", "Pushed aaaaaaa", "Released v2.1"],
  );
  assert.throws(() => publicItems({ message: "Rate limit" }));
});
test("GitHub refreshes coalesce, preserve stale data and recover", async () => {
  let now = 0,
    calls = 0,
    failed = false;
  const load = activityCache(
    async (url) => {
      calls++;
      if (failed) return new Response(null, { status: 403 });
      return Response.json(
        url.includes("/commits/")
          ? { commit: { message: "Public title\nDetails" } }
          : [push],
      );
    },
    () => now,
  );
  const [one, two] = await Promise.all([load(), load()]);
  assert.equal(calls, 2);
  assert.deepEqual(one, two);
  assert.equal(one.items[0].label, "Public title");
  failed = true;
  now = 899999;
  assert.deepEqual(await load(), one);
  now++;
  assert.deepEqual(await load(), { ...one, stale: true });
  assert.equal(calls, 3);
  failed = false;
  now += 300000;
  assert.deepEqual(await load(), one);
  const offline = activityCache(async () => {
    throw Error("offline");
  });
  assert.deepEqual(await offline(), { items: [], stale: true });
});
test("Project flags combine category, language, tool and search", () => {
  const project = {
    personal: true,
    name: "DooList",
    tech: ["Ruby on Rails", "React"],
  };
  const options = choices([project]);
  const parsed = parseFilters(
    ["--category", "personal", "--language", "ruby", "--tech", "ruby-on-rails"],
    options,
  );
  assert(matches(project, parsed, "doo"));
  assert(!matches(project, parsed, "other"));
  assert.equal(parseFilters(["--tech", "unknown"], options), null);
  assert.equal(parseFilters(["--personal", "--featured"], options), null);
});
test("Filters transfer across views and activity is linked in both modes", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(15000);
    const base = process.env.TEST_URL || "http://localhost:3000";
    await page.goto(new URL("/gui#projects", base).href);
    const activity = page.locator(".activity");
    await activity.locator("li a").first().waitFor();
    assert.match(
      await activity.locator("li a").first().getAttribute("href"),
      /^https:\/\/github.com\//,
    );
    await activity.screenshot({ path: "/tmp/archive-activity.png" });
    await page.getByLabel("Category").selectOption("Personal");
    await page.getByLabel("Technology").selectOption("React");
    await page.getByLabel("Language").selectOption("TypeScript");
    assert.equal(await page.locator(".projects article").count(), 1);
    await page.locator("#projects").evaluate((el) => el.scrollIntoView());
    await page.screenshot({ path: "/tmp/archive-projects.png" });
    await page.locator(".switch button").last().click();
    await page
      .getByRole("log")
      .getByText(/capyba-ui —/)
      .waitFor();
    const cmd = page.locator("#cmd");
    await cmd.fill("projects --language c++ --tech petsc");
    await cmd.press("Enter");
    assert.match(
      await page.locator("[role=log] pre").last().innerText(),
      /2d-fem-solver/,
    );
    await page.locator(".switch button").first().click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByLabel("Technology").waitFor();
    assert.equal(await page.getByLabel("Language").inputValue(), "C++");
    await page.getByLabel("Language").selectOption("Python");
    await page.locator(".empty").waitFor();
    await page.getByRole("button", { name: /Clear filters/ }).click();
    assert.equal(await page.getByLabel("Technology").inputValue(), "");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.goto(new URL("/cli?command=activity", base).href);
    await activity.locator("li a").first().waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  } finally {
    await browser.close();
  }
});
