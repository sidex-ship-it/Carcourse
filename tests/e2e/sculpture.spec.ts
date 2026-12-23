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
  const label = stage.locator("text").first();
  const front = await label.getAttribute("transform");
  await stage.press("ArrowRight");
  await expect(label).not.toHaveAttribute("transform", front!);
  await stage.press("Home");
  await expect(label).toHaveAttribute("transform", front!);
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
