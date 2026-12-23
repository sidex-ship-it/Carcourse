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
      await page.locator("header[data-scrolled]").waitFor();
      await expect(shape).toHaveAttribute("transform", /rotate\(-10\)/);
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
      const stage = targeting.locator(".modelStage");
      const canvas = stage.locator("canvas");
      await canvas.scrollIntoViewIfNeeded();
      // On the reverse only the neutral back plate should be visible.
      const blueArea = () =>
        canvas.evaluate((surface: HTMLCanvasElement) => {
          const { width: w, height: h } = surface;
          const pixels = surface
            .getContext("2d")!
            .getImageData(0, 0, w, h).data;
          let blue = 0;
          for (let i = 0; i < pixels.length; i += 40)
            if (pixels[i + 3] === 255 && pixels[i + 2] > pixels[i] + 60) blue++;
          return (blue * 10) / (w * h);
        });
      await expect.poll(blueArea).toBeGreaterThan(0.05);
      const box3d = await canvas.boundingBox();
      if (!box3d) throw new Error("Нет модели мишени");
      const { x, y, width: w, height: h } = box3d;
      const from = { x: x + w * 0.6, y: y + h * 0.48 },
        to = { x: x + w * 0.14, y: y + h * 0.48 };
      if (width < 500) {
        const cdp = await page.context().newCDPSession(page);
        for (const [type, touchPoints] of [
          ["touchStart", [from]],
          ["touchMove", [to]],
          ["touchEnd", []],
        ] as const)
          await cdp.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: [...touchPoints],
          });
        await cdp.detach();
      } else {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(to.x, to.y, { steps: 5 });
        await page.mouse.up();
      }
      await expect.poll(blueArea).toBeLessThan(0.001);
      await canvas.click({ position: { x: w * 0.5, y: h * 0.47 } });
      await expect(targeting.locator("[aria-pressed=true]")).toHaveCount(0);
      await targeting.getByRole("button", { name: /Исходный вид/ }).click();
      await expect.poll(blueArea).toBeGreaterThan(0.05);
      const position = { x: w * 0.19, y: h * 0.41 };
      if (width < 500) await canvas.tap({ position });
      else await canvas.click({ position });
      await expect(targeting.locator("p")).toContainText("Яндексе");
      await expect(
        page.locator("#services .offerings button").nth(2),
      ).toHaveAttribute("aria-expanded", "true");
      await targeting.getByRole("button", { name: /Блогеры/ }).click();
      await expect(
        page.locator("#services .offerings button").nth(3),
      ).toHaveAttribute("aria-expanded", "true");
      await page.locator("#services .offerings button").nth(1).click();
      await expect(
        targeting.getByRole("button", { name: /VK Реклама/ }),
      ).toHaveAttribute("aria-pressed", "true");
      if (width !== 320)
        await targeting.screenshot({
          path: "test-results/channels-" + width + ".png",
        });
      await page.locator(".toggleFunnel").click();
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
      await budget.locator("#expense0").fill("");
      await expect(budget.getByRole("alert")).toBeVisible();
      await budget.locator("#expense0").fill("30000");
      await expect(budget.locator(".estimateTotal")).toContainText(/165\s000/);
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
      await budget.locator(".fee").click();
      await expect(budget.locator(".expense-detail")).toContainText(
        "Услуги агентства",
      );
      await budget.getByText("Обсудить этот бюджет", { exact: false }).click();
      await expect(page.locator("#brief-adBudget")).toHaveValue("95000");
      expect(errors).toEqual([]);
    });
  });
}
