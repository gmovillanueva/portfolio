import { chromium } from "playwright";
import { existsSync } from "node:fs";

const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.goto(
    new URL("/resume", process.env.TEST_URL || "http://localhost:3000").href,
  );
  await page.locator(".resume h1").waitFor();
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: "public/resume.pdf",
    preferCSSPageSize: true,
    tagged: true,
  });
} finally {
  await browser.close();
}
