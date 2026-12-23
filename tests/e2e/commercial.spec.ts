import { test, expect } from "./fixture";
test("Навигация, тарифы, коллаборации и слайды", async ({ page }) => {
  await page.goto("/");
  for (const a of await page.locator(".desktop-nav a,.hero-actions a").all()) {
    const id = await a.getAttribute("href");
    await a.click();
    await expect(page.locator(id!)).toBeInViewport();
  }
  for (const row of await page.locator("#services .offerings button").all()) {
    if ((await row.getAttribute("aria-expanded")) === "true") await row.click();
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
  }
  for (const format of await page.locator(".formats button").all()) {
    await format.click();
    await expect(format).toHaveAttribute("aria-pressed", "true");
  }
  await page.locator(".joinButton").click();
  await expect(page.locator(".joinButton")).toContainText("Объединить");
  for (const [i, name] of ["START", "BUSINESS", "SCALE"].entries()) {
    const cta = page.locator(".plans .button").nth(i);
    const href = await cta.getAttribute("href");
    if (href) {
      expect(decodeURIComponent(href)).toContain(name);
      expect(href).toMatch(/^https:\/\/t.me\//);
    } else {
      await cta.click();
      await expect(page.locator(".brief-intro")).toContainText(name);
      await page.keyboard.press("Escape");
    }
    await page.locator(".switches button").nth(i).click();
    await expect(page.locator(".estimateTotal")).toContainText(
      [/105\s000/, /170\s000/, /230\s000/][i],
    );
  }
  await page.locator(".compare>button").click();
  await page.locator(".compare th button").first().click();
  await expect(page.locator(".compare td[colspan]")).toBeVisible();
  const report = page.locator("#analytics .presentation").first();
  for (let i = 1; i <= 10; i++) {
    await expect(report.locator(".slideMeta")).toContainText(
      String(i).padStart(2, "0") + " / 10",
    );
    await report.getByLabel("Следующий слайд").click();
  }
  await report.getByLabel("На весь экран").click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".fullReport h3")).toHaveText("Результаты месяца");
  await page.keyboard.press("Escape");
  await expect(page.locator(".printReport .reportPage")).toHaveCount(10);
  const pdf = await page.pdf({
    preferCSSPageSize: true,
    printBackground: true,
  });
  expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(10);
  await page.locator("#faq button").last().click();
  await expect(page.locator("#faq-11")).toBeVisible();
  await page.locator("#contact .button").last().click();
  await expect(page.locator(".brief-dialog")).toBeVisible();
});
test("Категории, бюджет и перенос в бриф", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  for (const name of [
    "Электроника",
    "Fashion",
    "Аксессуары",
    "Парфюмерия",
    "Косметика",
  ]) {
    await page.getByLabel("Следующий продукт").click();
    await expect(page.locator(".productSwitch")).toContainText(name);
    if (name !== "Косметика")
      await expect
        .poll(() =>
          page
            .locator("#journey canvas")
            .evaluate((el: HTMLCanvasElement) => el.width),
        )
        .toBeGreaterThan(560);
    const stage = page.locator("#journey .modelStage");
    const layer = stage.locator(".pieceIn").locator("canvas,svg").first();
    const bounds = await stage.boundingBox();
    const product = await layer.boundingBox();
    expect(product?.width).toBeCloseTo(bounds!.width, 0);
    expect(product?.height).toBeCloseTo(bounds!.height, 0);
    expect(product?.x).toBeCloseTo(bounds!.x, 0);
    expect(product?.y).toBeCloseTo(bounds!.y, 0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  }
  await page.locator("#budget .switches button").first().click();
  await expect(page.locator("#expense1")).toBeDisabled();
  for (const v of ["-1", "1000000000", ""]) {
    await page.locator("#expense0").fill(v);
    await expect(page.locator("#budget .primary")).toBeDisabled();
  }
  await page.locator("#expense0").fill("0");
  await page.locator("#budget .primary").click();
  await expect(page.locator("#brief-adBudget")).toHaveValue("35000");
  await expect(page.locator(".splitInfo")).toContainText("Яндекс Директ · 0");
});

test("Категории в 3D сохраняют границы при изменении ширины", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  const hero = page.locator("#journey");
  for (const width of [1440, 375, 430, 1280]) {
    await hero.getByLabel("Следующий продукт").click();
    await page.setViewportSize({ width, height: 900 });
    const canvas = hero.locator("canvas");
    await expect
      .poll(() =>
        canvas.evaluate((el: HTMLCanvasElement) => {
          const area = el.closest(".modelStage")!.getBoundingClientRect();
          const bounds = el.getBoundingClientRect();
          const pixels = el
            .getContext("2d")!
            .getImageData(0, 0, el.width, el.height).data;
          return (
            area.width > 0 &&
            area.width <= 551 &&
            area.width <= innerWidth &&
            Math.abs(bounds.width - area.width) < 1 &&
            Math.abs(bounds.height - area.height) < 1 &&
            pixels.some((value, i) => i % 4 === 3 && value > 0)
          );
        }),
      )
      .toBe(true);
  }
});
