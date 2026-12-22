import { test, expect } from "./fixture";
test("Демонстрационный отчёт и актуальные условия", async ({ page }) => {
  await page.goto("/");
  const report = page.locator("#analytics .report");
  await expect(report).toContainText("Условные данные");
  await expect(report.locator("strong")).toHaveText("40%");
  await report.getByRole("button", { name: "Яндекс Директ" }).click();
  await expect(report.locator("strong")).toHaveText("60%");
  await expect(report.locator("dd").last()).toHaveText("800 ₽");
  await expect(page.locator("#pricing")).toContainText(/70\s000 ₽/);
  await expect(page.locator("main")).not.toContainText("скидк");
});
