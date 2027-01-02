import { chromium } from "playwright";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

test("mail shares drafts across modes without saving them to shell history", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 320, height: 720 },
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(12000);
    await p.goto(
      new URL("/gui#contact", process.env.TEST_URL || "http://localhost:3000")
        .href,
    );
    await p.locator(".crumbs").waitFor();
    const text = "Private test & C++\nNext line #2";
    await p.locator("#subject").fill("From GUI");
    await p.locator("#message").fill(text);
    const link = new URL(
      await p
        .getByText("Open email draft", { exact: false })
        .getAttribute("href"),
    );
    assert.equal(link.searchParams.get("body"), text.replace("\n", "\r\n"));
    await p.locator(".switch button").last().click();
    const cmd = p.locator("#cmd");
    await cmd.fill("mail secret-argument");
    await cmd.press("Enter");
    await cmd.fill("mail");
    await cmd.press("Enter");
    await p.getByRole("dialog", { name: "willos / mail" }).waitFor();
    assert.equal(await p.locator("#message").inputValue(), text);
    assert.equal(await p.locator("#subject").inputValue(), "From GUI");
    assert.ok(
      await p
        .locator(".shell-mail")
        .evaluate((d) => d.scrollWidth <= d.clientWidth),
    );
    await p.locator("#message").fill("Edited in willos");
    await p.keyboard.press("Escape");
    await p.locator("#cmd:focus").waitFor();
    assert.doesNotMatch(
      await p.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
      /secret-argument|Private test|Edited in willos/,
    );
    await p.locator(".switch button").first().click();
    await p.locator("#message").waitFor();
    assert.equal(await p.locator("#message").inputValue(), "Edited in willos");
  } finally {
    await browser.close();
  }
});

test(
  "configured mail validates and handles failed and accepted submissions with a fake transport",
  { skip: !existsSync("dist/server/pages.json") },
  async (t) => {
    const { serve } = await import("@hono/node-server");
    const calls = [];
    process.env.RESEND_API_KEY = "fixture";
    process.env.PORTFOLIO_MAIL_FROM = "demo@example.com";
    t.mock.method(globalThis, "fetch", async (url, init) => {
      if (String(url) !== "https://api.resend.com/emails")
        return new Response(null, { status: 503 });
      calls.push(JSON.parse(init.body));
      return calls.length === 1
        ? new Response(null, { status: 503 })
        : Response.json({ id: "fixture" });
    });
    const { app } = await import("../server.mjs");
    const server = serve({ fetch: app.fetch, hostname: "127.0.0.1", port: 0 });
    t.after(() => server.close());
    await new Promise((resolve) => server.once("listening", resolve));
    const browser = await chromium.launch({
      executablePath: existsSync("/usr/bin/chromium")
        ? "/usr/bin/chromium"
        : undefined,
    });
    try {
      const p = await browser.newPage({ reducedMotion: "reduce" });
      p.setDefaultTimeout(12000);
      await p.goto(
        "http://127.0.0.1:" + server.address().port + "/gui#contact",
      );
      const send = p.getByRole("button", { name: /Send message/ });
      await send.click();
      await p.getByText(/Check your reply/).waitFor();
      assert.equal(calls.length, 0);
      await p.locator("#message").fill("Demo message");
      await p.locator("#reply").fill("demo@example.com");
      await send.click();
      await p.getByText(/couldn’t confirm/).waitFor();
      assert.equal(await p.locator("#message").inputValue(), "Demo message");
      await p.locator("#reply").fill("second@example.com");
      await send.click();
      await p.getByText(/accepted for delivery/).waitFor();
      assert.equal(calls.length, 2);
      assert.equal(await p.locator("#message").inputValue(), "");
    } finally {
      await browser.close();
    }
  },
);
