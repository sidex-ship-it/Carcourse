import { test, expect } from "./fixture";
test("Путь к выбору бренда работает с клавиатуры без WebGL", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  await expect(page.locator("#targeting canvas")).toHaveCount(1);
  const phases = page.locator(".phaseTabs button");
  for (const [i, word] of ["блогеров", "покупателей", "брендов"].entries()) {
    await phases.nth(i).press("Enter");
    await expect(phases.nth(i)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".phaseText")).toContainText(word);
  }
});

test("Этикетка поворачивается вместе с корпусом, сброс восстанавливает вид", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  const stage = page.locator("#journey .modelStage");
  const surface = stage.locator("canvas");
  // Sample the central label after the higher-resolution resting frame lands.
  const signature = () =>
    surface.evaluate((c: HTMLCanvasElement) => {
      if (c.width <= 560) return null;
      const pixels = c
        .getContext("2d")!
        .getImageData(
          c.width * 0.4,
          c.height * 0.33,
          c.width * 0.2,
          c.height * 0.33,
        ).data;
      let hash = 0;
      for (let i = 0; i < pixels.length; i += 16)
        hash = (Math.imul(hash, 31) + pixels[i]) | 0;
      return hash;
    });
  await expect.poll(signature).not.toBeNull();
  const front = await signature();
  expect(front).not.toBe(0);
  await stage.press("ArrowRight");
  await expect
    .poll(async () => ((await signature()) ?? front) !== front)
    .toBe(true);
  await stage.press("Home");
  await expect.poll(signature).toBe(front);
  const link = page.locator("#partners use").first();
  const start = await link.getAttribute("x");
  await page.locator(".joinButton").click();
  await expect(link).not.toHaveAttribute("x", start!);
});

test("Анимации канала, тарифов и отчёта учитывают настройки движения", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  await page.locator(".phaseTabs button").nth(1).click();
  await expect(page.locator(".channelTrace")).toHaveCSS(
    "animation-name",
    "traceOrbit",
  );
  await expect(page.locator("#journey [data-part='1']")).toHaveAttribute(
    "data-selected",
    "true",
  );
  const blocks = page
    .locator(".plans article")
    .last()
    .locator(".planObject > g");
  await blocks.first().scrollIntoViewIfNeeded();
  await expect(blocks.first()).toHaveCSS("animation-name", "assembleBlock");
  const bar = page.locator("#journey .pieceIn");
  await expect(bar).toHaveCSS("animation-name", "swapIn");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(bar).toHaveCSS("animation-name", "none");
  await expect(blocks.first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".channelTrace")).toHaveCSS(
    "animation-name",
    "none",
  );
});

test("Прокрутка раскрывает услуги, бюджет и обложку отчёта", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("header[data-scrolled]").waitFor();
  for (const [selector, animation] of [
    ["#services .offerings small", "accentIn"],
    [".partnerPath span", "accentIn"],
    ["#budget .sector", "land"],
    ["#analytics .spread .coverArt ellipse", "unfoldCover"],
    ["#faq .offerings small", "accentIn"],
    ["#contact .contactActions", "riseIntoPlace"],
  ]) {
    const row = page.locator(selector).first();
    await row.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    await expect(row).toHaveCSS("animation-name", animation);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#budget .sector").first()).toHaveCSS(
    "animation-name",
    "none",
  );
});
