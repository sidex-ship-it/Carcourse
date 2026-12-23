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
      await expect(stages).toHaveCount(5);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      const hero = stages.first();
      const shape = hero.locator("g[data-part]").first();
      const initial = await shape.getAttribute("transform");
      await hero.press("ArrowRight");
      await expect(shape).not.toHaveAttribute("transform", initial!);
      await hero.press("Home");
      await expect(shape).toHaveAttribute("transform", initial!);
      const target = hero.locator('g[data-part="2"] circle').last();
      if (width < 500) await target.tap();
      else await target.click();
      await expect(page.locator(".phaseTabs button").last()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      const targeting = page.locator("#targeting");
      const disc = targeting.locator(".audienceDisc");
      const transform = await disc.getAttribute("transform");
      await targeting.locator(".modelStage").press("ArrowRight");
      await expect(disc).not.toHaveAttribute("transform", transform!);
      await targeting.getByRole("button", { name: /Исходный вид/ }).click();
      await expect(disc).toHaveAttribute("transform", transform!);
      const direct = targeting
        .locator('.targetArrow[data-part="1"] .arrowBody rect')
        .last();
      if (width < 500) await direct.tap();
      else await direct.click();
      await expect(targeting.locator("p")).toContainText("Яндексе");
      await expect(page.locator(".offerings button").nth(2)).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      await targeting.getByRole("button", { name: /Блогеры/ }).click();
      await expect(page.locator(".offerings button").nth(3)).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      await page.locator(".offerings button").nth(1).click();
      await expect(
        targeting.getByRole("button", { name: /VK Реклама/ }),
      ).toHaveAttribute("aria-pressed", "true");
      if (width !== 320)
        await targeting.screenshot({
          path: "test-results/channels-" + width + ".png",
        });
      const funnel = page.locator("#funnel");
      for (const [name, value] of [
        ["Показы", "40000"],
        ["Переходы", "900"],
        ["Заявки", "45"],
      ])
        await funnel.getByLabel(name, { exact: true }).fill(value);
      await expect(funnel.locator("b")).toHaveText("5%");
      await funnel.getByLabel("Заявки", { exact: true }).fill("1000");
      await expect(funnel.locator("#funnel-error")).toBeVisible();
      await funnel.getByLabel("Заявки", { exact: true }).fill("9");
      await expect(funnel.locator("b")).toHaveText("1%");
      await funnel.getByText("Сбросить").click();
      await expect(funnel.getByLabel("Заявки", { exact: true })).toHaveValue(
        "",
      );
      const budget = page.locator("#budget");
      await budget.locator("input").fill("");
      await expect(budget.getByRole("alert")).toBeVisible();
      await budget.locator("input").fill("30000");
      await expect(budget.locator(".estimateTotal")).toContainText(/100\s000/);
      const ring = budget.locator(".modelStage");
      await ring.scrollIntoViewIfNeeded();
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
        "Стоимость услуг",
      );
      await budget.getByText("Перенести расчёт", { exact: false }).click();
      await expect(page.locator("#brief-adBudget")).toHaveValue("30000");
      expect(errors).toEqual([]);
    });
  });
}
