import { expect, test } from "@playwright/test";

test("logo-only intro finishes and releases scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator("[data-intro-mark]")).toBeVisible();
  await expect(page.locator("[data-intro-mark]")).toHaveText("");
  await expect(page.locator("[data-intro-mark]")).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveCSS("overflow-y", "hidden");
  await page.mouse.wheel(0, 650);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await page.reload();
  await expect(page.locator("[data-intro-mark]")).toHaveCount(0);
});

test("desktop chapters and awards stay in their scroll scenes", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("portfolio-preloader-shown", "1"));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const chapters = page.locator("[data-about-chapter]");
  await expect(chapters).toHaveCount(3);
  await chapters.nth(1).scrollIntoViewIfNeeded();
  const portrait = page.locator("[data-about-portrait]");
  await expect(portrait).toBeInViewport();
  const cards = page.locator("[data-award-card]");
  await expect(cards).toHaveCount(6);
  await expect(cards.first()).toHaveCSS("position", "sticky");
  await cards.nth(2).scrollIntoViewIfNeeded();
  await expect(cards.nth(2)).toBeInViewport();
  await expect(page.locator("#awards-heading")).toBeInViewport();
  await page.screenshot({ path: "test-results/awards-desktop.png" });
});

test("reduced motion keeps all content in normal flow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await expect(page.locator("[data-intro-mark]")).toHaveCount(0);
  for (const chapter of await page.locator("[data-about-chapter]").all()) {
    await expect(chapter).toHaveCSS("opacity", "1");
    await expect(chapter).toHaveCSS("transform", "none");
  }
  await expect(page.locator("[data-award-card]").first()).toHaveCSS("position", "relative");
});

test("narrow mobile fits both languages without sticky cards", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("portfolio-preloader-shown", "1"));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  for (const locale of ["en", "id"]) {
    if (locale === "id") {
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      await page.getByRole("button", { name: "Switch to Indonesian" }).click();
      await page.keyboard.press("Escape");
    }
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("[data-award-card]").first()).toHaveCSS("position", "relative");
    const overflow = await page.locator("#about, #awards").evaluateAll(sections => sections.flatMap(section => Array.from(section.querySelectorAll("h2,h3,p"))).filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.textContent));
    expect(overflow).toEqual([]);
  }
  await page.locator("#awards").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "test-results/awards-mobile.png" });
});
