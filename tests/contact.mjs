import { chromium } from "playwright";
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

test("Contact draft, résumé links, mode switching and PDF downloads", async () => {
  const browser = await chromium.launch({
    executablePath: existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      permissions: ["clipboard-write", "clipboard-read"],
    });
    page.setDefaultTimeout(12000);
    await page.goto(
      new URL("/gui#contact", process.env.TEST_URL || "http://localhost:3000")
        .href,
    );
    const subject = page.getByLabel("Subject (optional)");
    await subject.fill("React & C++ #1");
    const mail = new URL(
      await page
        .getByRole("link", { name: /Open email draft/ })
        .getAttribute("href"),
    );
    assert.equal(mail.protocol, "mailto:");
    assert.equal(mail.searchParams.get("subject"), "React & C++ #1");
    await page.getByText("Copy email", { exact: true }).click();
    await page.getByText("Email copied.").waitFor();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      mail.pathname,
    );
    await page
      .locator("#contact")
      .screenshot({ path: "/tmp/contact-mobile.png" });
    await page.getByText("View résumé", { exact: false }).click();
    await page.waitForURL("**/resume");
    await page.locator(".resume h1").waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    async function download(action) {
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        action(),
      ]);
      assert.equal(file.suggestedFilename(), "William-Newton-Resume.pdf");
      assert.deepEqual(
        readFileSync(await file.path()),
        readFileSync("public/resume.pdf"),
      );
    }
    await download(() => page.locator(".resume .primary").click());
    await page.locator(".switch button").last().click();
    const cmd = page.locator("#cmd");
    await page.locator('[role=log] a[href="/resume"]').waitFor();
    await cmd.fill("cat ~/resume.txt");
    await cmd.press("Enter");
    await page.locator('[role=log] a[href="/resume.pdf"]').nth(1).waitFor();
    await cmd.fill("resume --download");
    await download(() => cmd.press("Enter"));
    await page.locator(".switch button").first().click();
    await page.waitForURL("**/resume");
    await page.locator(".resume-actions a").first().click();
    await page.waitForURL("**/gui#contact");
    assert.equal(await subject.inputValue(), "React & C++ #1");
  } finally {
    await browser.close();
  }
});
