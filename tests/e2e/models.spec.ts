import { test, expect } from "./fixture";
for (const width of [1440, 390, 320]) {
  test.describe("Модели " + width, () => {
    test.use({ viewport: { width, height: 950 }, hasTouch: width < 500 });
    test("Расчёт и управление", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const stages = page.locator(".modelStage");
      await expect(stages).toHaveCount(3);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      const hero = stages.first();
      const shape = hero.locator("ellipse[data-part]").first();
      const initial = await shape.getAttribute("transform");
      await hero.press("ArrowRight");
      await expect(shape).not.toHaveAttribute("transform", initial!);
      await hero.press("Home");
      await expect(shape).toHaveAttribute("transform", initial!);
      const target = hero.locator('g[data-part="2"] text');
      if (width < 500) await target.tap();
      else await target.click();
      await expect(page.locator(".phaseTabs button").last()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await page.locator(".reportTabs button").last().click();
      await expect(page.getByLabel("Показы", { exact: true })).toHaveValue(
        "40000",
      );
      const funnel = page.locator("#funnel");
      await funnel.locator('g[data-part="2"] text').click();
      await expect(funnel.locator("b")).toHaveText("5%");
      await funnel.getByLabel("Заявки", { exact: true }).fill("1000");
      await expect(funnel.locator("#funnel-error")).toBeVisible();
      await funnel.getByLabel("Заявки", { exact: true }).fill("9");
      await expect(funnel.locator("b")).toHaveText("1%");
      await funnel.getByText("Сбросить").click();
      await expect(funnel.getByLabel("Заявки", { exact: true })).toHaveValue(
        "45",
      );
      const budget = page.locator("#budget");
      await budget.locator("input").fill("");
      await expect(budget.getByRole("alert")).toBeVisible();
      await budget.locator("input").fill("30000");
      await expect(budget.locator(".estimateTotal")).toContainText(/100\s000/);
      const ring = budget.locator(".modelStage");
      const box = await ring.boundingBox();
      if (!box) throw Error("Нет модели бюджета");
      if (width === 1440) {
        const segment = ring.locator('g[data-part="0"]').first();
        const before = await segment.getAttribute("transform");
        await page.mouse.move(
          box.x + box.width * 0.5,
          box.y + box.height * 0.5,
        );
        await page.mouse.down();
        await page.mouse.move(
          box.x + box.width * 0.7,
          box.y + box.height * 0.45,
          { steps: 5 },
        );
        await page.mouse.up();
        await expect(segment).not.toHaveAttribute("transform", before!);
        await budget.getByRole("button", { name: /Исходный вид/ }).click();
        await expect(segment).toHaveAttribute("transform", before!);
      }
      await ring.click({
        position: { x: box.width * 0.5, y: box.height * 0.22 },
      });
      await expect(budget.locator(".expense-detail")).toContainText(
        "Фиксированная",
      );
      await budget.getByText("Перенести расчёт", { exact: false }).click();
      await expect(page.locator("#brief-adBudget")).toHaveValue("30000");
      expect(errors).toEqual([]);
    });
  });
}
