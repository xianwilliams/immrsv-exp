import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

// Serve the LOCAL build under an allowed hostname. The Google tag is mocked;
// no test events or contact submissions leave this browser.
const local = process.env.BASE_URL || "http://127.0.0.1:3202";
const origin = "https://immrsv-exp.vercel.app";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
await fs.mkdir("qa", { recursive: true });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    let tags = 0;
    const errors = [];
    await context.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url());
      const response = await route.fetch({ url: `${local}${url.pathname}${url.search}` });
      await route.fulfill({ response });
    });
    await context.route("https://www.googletagmanager.com/**", async (route) => {
      tags++;
      await route.fulfill({ contentType: "application/javascript", body: "/* mocked Analytics */" });
    });
    await context.route("**/*google-analytics.com/**", (route) => route.abort());
    await context.route("https://api.web3forms.com/**", (route) => route.abort());
    const page = await context.newPage();
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${origin}/?email=private@example.com#contact`);
    const notice = page.getByRole("region", { name: "Analytics cookie choice" });
    await notice.waitFor();
    assert.equal(tags, 0, "Do not load Google before consent.");
    await page.screenshot({ path: `qa/analytics-choice-${width}.png` });
    const box = await notice.boundingBox();
    assert(box.x >= 0 && box.x + box.width <= width, "Choice fits the viewport.");
    await notice.getByRole("button", { name: "Decline", exact: true }).click();
    await page.reload();
    await page.getByRole("button", { name: "Cookie settings" }).waitFor();
    assert.equal(await notice.count(), 0, "Remember a declined choice.");
    assert.equal(tags, 0);
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await notice.getByRole("button", { name: "Allow analytics", exact: true }).click();
    await page.waitForFunction(() => window.dataLayer?.some(v => v[0] === "event"));
    const views = () => page.evaluate(() => window.dataLayer.filter(v => v[0] === "event" && v[1] === "page_view").map(v => v[2]));
    assert.equal(tags, 1);
    assert.deepEqual((await views()).map(v => v.page_location), [`${origin}/`]);
    const init = await page.evaluate(() => window.dataLayer.find(v => v[0] === "config")[2]);
    assert.equal(init.send_page_view, false);
    assert.equal(init.allow_google_signals, false);
    assert.equal(init.page_location, `${origin}/`);
    // Query/hash-only changes and private form typing must not emit events.
    await page.locator('#contact [name="message"]').fill("PRIVATE TEST MESSAGE — must never be tracked");
    await page.evaluate(() => history.replaceState(null, "", "/?subject=private#about"));
    await page.waitForTimeout(150);
    assert.equal((await views()).length, 1);
    assert.equal(await page.evaluate(() => JSON.stringify(window.dataLayer).includes("PRIVATE TEST")), false);

    // Use real Next links, covering client navigation and back navigation.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    if (width > 699) {
      await page.locator("button.work-card").first().click();
      await page.getByRole("link", { name: "EXPLORE THE FULL PROJECT" }).click();
    } else {
      await page.locator('a.work-card-label').first().click();
    }
    await page.waitForURL(/\/work\//);
    await page.waitForFunction(() => window.dataLayer?.filter(v => v[1] === "page_view").length === 2);
    assert.equal(tags, 1, "Navigation must not load a second tag.");
    await page.getByRole("link", { name: "IMMRSV home" }).first().click();
    await page.waitForFunction(() => window.dataLayer?.filter(v => v[1] === "page_view").length === 3);

    // Changing one's mind clears GA cookies and unloads the tag.
    await context.addCookies([{ name: "_ga", value: "test-cookie", domain: "immrsv-exp.vercel.app", path: "/" }]);
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await notice.getByRole("button", { name: "Decline", exact: true }).click();
    await page.waitForFunction(() => !window.dataLayer);
    assert.equal((await context.cookies()).some(c => c.name === "_ga"), false);
    assert.equal(tags, 1);
    await page.goto(`${origin}/studio`);
    assert.equal(await notice.count(), 0);
    assert.equal(tags, 1, "Studio must never load the site Analytics tag.");
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`${width}px: consent, sanitized URLs, no form content, SPA views, opt-out, and Studio exclusion passed.`);
  }
  const localPage = await browser.newPage();
  await localPage.goto(local);
  await localPage.waitForTimeout(300);
  assert.equal(await localPage.locator(".analytics-notice, #immrsv-google-analytics").count(), 0);
  console.log("Localhost reporting stays disabled. No real Analytics events or form submissions sent.");
} finally {
  await browser.close();
}
