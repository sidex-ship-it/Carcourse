import { test, expect } from "./fixture";
for (const width of [1440, 390])
  test(`Основной сценарий ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Мы делаем",
    );
    await expect(page.locator("main > section")).toHaveCount(7);
    await page.locator(".phaseTabs button").nth(1).click();
    await expect(page.locator(".phaseText")).toContainText("покупателей");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 390) {
      await page.getByRole("button", { name: "Открыть меню" }).click();
      await expect(
        page.getByRole("dialog", { name: "AGENCY", exact: true }),
      ).toBeVisible();
      await page
        .getByRole("navigation", { name: "Мобильная навигация" })
        .getByRole("link", { name: "Услуги" })
        .click();
      await expect(
        page.getByRole("dialog", { name: "AGENCY", exact: true }),
      ).not.toBeVisible();
    }
    const rows = page.locator(".offerings button");
    await expect(rows).toHaveCount(7);
    await rows.first().press("ArrowDown");
    await expect(rows.nth(1)).toHaveAttribute("aria-expanded", "true");
    const direct = (await page.locator(".plans a").count()) > 0;
    if (direct) await page.locator(".hero-actions button").click();
    else await page.getByText("Выбрать Business").click();
    const dialog = page.getByRole("dialog", { name: "С чего начнём?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Подготовить бриф" }).click();
    await expect(
      page.getByText("Укажите, как к вам обращаться."),
    ).toBeVisible();
    await page.getByLabel("Как к вам обращаться").fill("Иван");
    await page.getByLabel("Бренд или сайт").fill("Компания Тест");
    await page
      .getByLabel("Какая задача стоит перед брендом?")
      .fill("Нужны целевые заявки в Москве");
    await page.getByLabel("Рекламный бюджет, ₽ / месяц").fill("250000");
    await page.getByRole("checkbox", { name: "Яндекс Директ" }).check();
    await dialog.getByRole("button", { name: "Подготовить бриф" }).click();
    await expect(
      page.getByRole("dialog", { name: "Бриф готов." }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Бриф готов." }),
    ).toBeFocused();
    await expect(page.getByLabel("Текст готового брифа")).toContainText(
      "Нужны целевые заявки",
    );
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Скачать .txt" }).click();
    expect((await download).suggestedFilename()).toBe("agency-brief.txt");
    await page.getByRole("button", { name: "Закрыть бриф" }).click();
    if (direct) await page.locator("#budget .primary").click();
    else await page.getByText("Начать сотрудничество").click();
    await page.getByLabel("Рекламный бюджет, ₽ / месяц").fill("250000");
    await dialog.getByRole("button", { name: "Подготовить бриф" }).click();
    await page.getByRole("button", { name: "Изменить бриф" }).click();
    await expect(page.getByLabel("Как к вам обращаться")).toHaveValue("Иван");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await page
      .getByRole("button", { name: "Обсудить проект", exact: true })
      .first()
      .click();
    await expect(page.getByLabel("Рекламный бюджет, ₽ / месяц")).toHaveValue(
      "250000",
    );
    await page.keyboard.press("Escape");
    await expect(page.locator('a[href="https://t.me/username"]')).toHaveCount(
      0,
    );
    await page.screenshot({
      path: `test-results/agency-${width}.png`,
      fullPage: true,
    });
    expect(errors).toEqual([]);
  });
test("Старые страницы отсутствуют", async ({ page }) => {
  const response = await page.goto("/learn/piston-crank");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Здесь пока ничего нет." }),
  ).toBeVisible();
});
