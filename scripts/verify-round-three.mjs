import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const base = process.env.BASE_URL || "http://127.0.0.1:3200";
assert(
  ["localhost", "127.0.0.1"].includes(new URL(base).hostname),
  "Local preview only",
);
const ids = [
  "pandora-las-vegas",
  "maison-margiela",
  "crumbl-conference",
  "crumbl-edmonton",
  "crumbl",
  "starry",
];
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const errors = [];
await fs.mkdir("qa", { recursive: true });
async function ready(page, path = "/") {
  const response = await page.goto(base + path, { waitUntil: "networkidle" });
  assert.equal(response.status(), 200, path);
  await page.evaluate(() => document.fonts.ready);
}
async function noOverflow(page) {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    `Horizontal overflow on ${page.url()}`,
  );
}
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  // Any accidental submission is blocked: this verifier never sends email.
  await page.route("https://api.web3forms.com/**", (route) => route.abort());
  for (const [width, height] of [
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await ready(page);
    assert.equal(
      await page.title(),
      "IMMRSV | Scalable Experiential Production | SLC-Based",
    );
    assert.equal(await page.locator(".work-card").count(), 6);
    const boxes = await page.locator(".work-card").evaluateAll((elements) =>
      elements.map((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, left: r.left };
      }),
    );
    assert.equal(new Set(boxes.map((b) => Math.round(b.top))).size, 2);
    assert.equal(new Set(boxes.map((b) => Math.round(b.left))).size, 3);
    assert(
      boxes.every((b) => b.bottom <= height && b.top >= 76),
      `${width}: all six projects must fit below the header`,
    );
    for (const img of await page.locator(".work-card img").all())
      await img.evaluate((el) => el.decode());
    assert.deepEqual(
      await page
        .locator(".work-mobile > a")
        .evaluateAll((els) => els.map((el) => el.getAttribute("href"))),
      ids.map((id) => `/work/${id}`),
    );
    assert.equal(
      await page
        .locator(
          ".hero-slideshow, .work-caption, #about img, #contact img, .client-preview",
        )
        .count(),
      0,
    );
    await noOverflow(page);
    await page.screenshot({ path: `qa/round3-opening-${width}.png` });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const id of ["about", "services", "clients", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    const header = await page.locator(".site-header").boundingBox();
    assert(Math.abs(header.y) < 1, "Navigation must stay at the viewport top");
    assert(
      await page.locator(".site-header").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + 30, 20));
      }),
      "Content must scroll behind navigation",
    );
  }
  const details = page.locator("#services details");
  for (let i = 0; i < (await details.count()); i++) {
    await details.nth(i).locator("summary").hover();
    assert(
      await details.nth(i).evaluate((el) => el.open),
      "Each service opens on hover",
    );
    assert.equal(await page.locator("#services details[open]").count(), 1);
  }
  await page.mouse.move(5, 5);
  await details.nth(0).locator("summary").focus();
  await page.keyboard.press("Enter");
  assert(
    await details.nth(0).evaluate((el) => el.open),
    "Keyboard opening remains available",
  );
  const names = await page
    .locator(".client-mark img")
    .evaluateAll((els) => els.map((el) => el.alt));
  for (const name of ["Olay", "St Regis", "Aptive", "Swig", "Brandless"])
    assert(names.includes(name), `Missing ${name} logo`);
  assert(!names.includes("Comfort Cases"));
  assert.equal(
    await page.locator(".client-mark a, .client-mark button").count(),
    0,
  );
  for (const img of await page.locator(".client-mark img").all())
    await img.evaluate((el) => el.decode());
  await page
    .locator("#clients")
    .screenshot({ path: "qa/round3-clients-final.png" });
  const form = page.locator("#contact form");
  const fields = form.locator(
    "input:not([type=hidden]):not([name=botcheck]), textarea",
  );
  for (const field of await fields.all()) {
    const style = await field.evaluate((el) => ({
      radius: parseFloat(getComputedStyle(el).borderRadius),
      bg: getComputedStyle(el).backgroundColor,
    }));
    assert(style.radius >= 8 && style.bg !== "rgba(0, 0, 0, 0)");
  }
  const formBox = await form.boundingBox();
  assert(Math.abs(formBox.x + formBox.width / 2 - 720) < 2, "Form is centered");
  assert.match(
    await page.locator("#contact").innerText(),
    /A first idea\? A full brief\? An extra set of hands\? Let's talk about it\./,
  );
  await page
    .locator("#contact")
    .screenshot({ path: "qa/round3-contact-final.png" });
  await ready(page);
  for (let i = 0; i < ids.length; i++) {
    await page.locator(".work-card").nth(i).click();
    const dialog = page.locator(".project-dialog");
    await dialog.waitFor();
    const copy = await dialog
      .locator(".project-detail-body > p")
      .first()
      .innerText();
    assert(copy.length > 150, "Updated project overview is visible");
    const credit = await dialog.locator(".project-credit").innerText();
    assert.match(credit, /Lead Agenc/);
    assert.equal(await dialog.locator(".project-photos-controls p").count(), 0);
    const href = await dialog
      .getByRole("link", { name: /EXPLORE THE FULL PROJECT/ })
      .getAttribute("href");
    assert.equal(href, `/work/${ids[i]}`);
    await page.keyboard.press("Escape");
    const casePage = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    casePage.on("pageerror", (error) => errors.push(error.message));
    await ready(casePage, href);
    assert.equal(
      await casePage.locator(".case-overview > p").first().innerText(),
      copy,
    );
    assert.equal(await casePage.locator(".case-credit").innerText(), credit);
    assert.equal(await casePage.locator("figcaption").count(), 0);
    if (ids[i] === "crumbl-edmonton") {
      const video = casePage.locator(".case-video video");
      await video.evaluate((el) => {
        el.preload = "metadata";
        el.load();
      });
      await casePage.waitForFunction(
        () => document.querySelector(".case-video video")?.readyState >= 1,
      );
      const duration = await video.evaluate((el) => el.duration);
      assert(
        duration > 23 && duration < 25,
        "Requested Edmonton video must load",
      );
      assert(await video.evaluate((el) => el.controls && el.playsInline));
      await video.evaluate((el) => {
        el.muted = true;
        return el.play();
      });
      await casePage.waitForFunction(
        () => document.querySelector(".case-video video")?.currentTime > 0.2,
      );
      await video.evaluate((el) => el.pause());
      await casePage
        .locator(".case-video")
        .screenshot({ path: "qa/round3-edmonton-video.png" });
    }
    await noOverflow(casePage);
    await casePage.close();
  }
  for (const width of [390, 320, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await ready(page);
    if (width < 700) {
      assert(!(await page.locator(".work-card").first().isVisible()));
      const swipe = page.locator(".work-mobile .swipe-gallery").first();
      await swipe.locator("img").first().click();
      assert.equal(
        await page.getByRole("dialog").count(),
        0,
        "Mobile photos do not open a popup",
      );
      await swipe.evaluate((el) => (el.scrollLeft = el.clientWidth));
      await page.waitForFunction(
        () =>
          document.querySelector(".work-mobile .swipe-gallery")?.scrollLeft >
          100,
      );
      await page.screenshot({ path: `qa/round3-mobile-${width}.png` });
      await page.locator(".work-mobile > a").first().click();
      await page.waitForURL("**/work/pandora-las-vegas");
      assert(
        await page.locator(".case-study main > .swipe-gallery").isVisible(),
      );
      assert(!(await page.locator(".case-desktop-lead").isVisible()));
    }
    await noOverflow(page);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await ready(page);
  await page.getByRole("button", { name: /dark mode/i }).click();
  for (const id of ["about", "services", "clients", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    const color = await page
      .locator(`#${id}`)
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.notEqual(color, "rgb(255, 255, 255)", `${id} should remain dark`);
  }
  await page
    .locator("#clients")
    .screenshot({ path: "qa/round3-dark-clients.png" });
  await page
    .locator("#contact")
    .screenshot({ path: "qa/round3-dark-contact.png" });
  for (const mobile of [false, true]) {
    const motion = await browser.newPage({
      viewport: { width: mobile ? 390 : 1440, height: mobile ? 844 : 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    motion.on("pageerror", (error) => errors.push(error.message));
    await ready(motion);
    await motion.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".intro")).display === "none",
    );
    const initialWidth = await motion
      .locator(".page-frame")
      .evaluate((el) => el.getBoundingClientRect().width);
    if (mobile) {
      await motion.getByRole("button", { name: "Toggle navigation" }).tap();
      await motion.locator('.mobile-menu a[href="#contact"]').tap();
      assert.equal(await motion.locator(".mobile-menu").count(), 0);
    } else {
      await motion.locator(".nav-cta").click();
    }
    await motion.waitForFunction(() => {
      const contact = document.querySelector("#contact");
      return (
        Math.abs(
          contact.getBoundingClientRect().top -
            parseFloat(getComputedStyle(contact).scrollMarginTop),
        ) < 2
      );
    });
    assert.equal(
      await motion
        .locator(".page-frame")
        .evaluate((el) => el.getBoundingClientRect().width),
      initialWidth,
      "The border reveal must not resize content and shift anchor targets",
    );
    assert(await motion.locator('#contact input[name="name"]').isVisible());
    await motion.screenshot({
      path: `qa/round3-navigation-${mobile ? "phone" : "desktop"}.png`,
    });
    await motion.close();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Round 3: six-project opening, sticky header, hover services, static logos, rounded form, all six case pages, video playback, mobile swiping and dark mode passed. No live data changed or email sent.",
  );
} finally {
  await browser.close();
}
