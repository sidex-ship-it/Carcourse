import { test, expect } from "./fixture";
test("Путь к выбору бренда работает с клавиатуры без WebGL", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(0);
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
