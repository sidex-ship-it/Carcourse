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
