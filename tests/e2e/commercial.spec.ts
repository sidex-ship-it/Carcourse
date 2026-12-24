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
  for (const [i, name] of ["TRIAL", "START", "BUSINESS"].entries()) {
    const cta = page.locator(".plans .button").nth(i);
    const href = await cta.getAttribute("href");
    if (href) {
      expect(decodeURIComponent(href)).toContain(name);
      expect(href).toMatch(/^https:\/\/t.me\//);
    } else {
      await cta.click();
      await expect(page.locator(".brief-intro")).toContainText(name);
      await expect(page.locator("#brief-plan")).toHaveValue(name);
      await expect(page.locator(".brief-intro")).toContainText(
        [/35\s000 ₽/, /55\s000 ₽/, /115\s000 ₽/][i],
      );
      await page.keyboard.press("Escape");
    }
    await page.locator(".switches button").nth(i).click();
    if (i === 0) await page.locator(".trialChoice button").first().click();
    await expect(page.locator(".estimateTotal")).toContainText(
      [/105\s000/, /155\s000/, /215\s000/][i],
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
  await expect(
    page.locator("#faq .offerings [aria-hidden=false]"),
  ).toBeVisible();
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
    await expect(page.locator(".productSwitch select")).toHaveValue(name);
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
  await page.locator(".spherePicker select").selectOption("Другая сфера");
  await expect(page.locator("#brief-category")).toHaveValue("Другая сфера");
  await page.locator("#brief-category").fill("Юридические услуги");
  await page.keyboard.press("Escape");
  await page.locator("#budget .switches button").first().click();
  await expect(page.locator("#budget .primary")).toBeDisabled();
  await page.locator(".trialChoice button").last().click();
  await expect(page.locator("#expense0")).toBeDisabled();
  await expect(page.locator("#expense1")).toBeEnabled();
  await expect(page.locator(".estimateTotal")).toContainText(/100\s000/);
  await page.locator(".trialChoice button").first().click();
  await expect(page.locator("#expense1")).toBeDisabled();
  for (const v of ["-1", "1000000000", ""]) {
    await page.locator("#expense0").fill(v);
    await expect(page.locator("#budget .primary")).toBeDisabled();
  }
  await page.locator("#expense0").fill("0");
  await page.locator("#budget .primary").click();
  await expect(page.locator("#brief-adBudget")).toHaveValue("35000");
  await expect(page.locator("#brief-platform")).toHaveValue("VK Реклама");
  await expect(page.locator(".splitInfo")).not.toContainText("Яндекс Директ");
  await expect(page.locator("#brief-category")).toHaveValue(
    "Юридические услуги",
  );
  await page.locator("#brief-platform").selectOption("Яндекс Директ");
  await expect(page.locator(".splitInfo")).not.toContainText("VK Реклама");
  await page.locator("#brief-plan").selectOption("START");
  await expect(page.locator("#brief-platform")).toHaveCount(0);
  await expect(page.locator("#brief-adBudget")).toHaveValue("");
  await expect(page.locator("#brief-plan option")).toHaveCount(5);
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

test("Тарифы и сравнение помещаются на узких и широких экранах", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  await page.locator(".compare>button").click();
  for (const width of [320, 375, 430, 960, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    // Allow the responsive layout and font metrics to settle after a resize.
    const measure = () =>
      page.evaluate(() => {
        const rects = (q: string) =>
          Array.from(document.querySelectorAll(q), (el) =>
            el.getBoundingClientRect(),
          );
        const same = (q: string) =>
          new Set(rects(q).map((r) => Math.round(r.top))).size === 1;
        return {
          fits:
            document.documentElement.scrollWidth <= innerWidth &&
            rects(".compare table,.plans .button").every(
              (r) => r.right <= innerWidth,
            ),
          align:
            innerWidth <= 930 || (same(".planPrice") && same(".plans .button")),
        };
      });
    await expect
      .poll(measure, { message: String(width) })
      .toEqual({ fits: true, align: true });
  }
});
