import { test, expect } from "@playwright/test";
for (const width of [1440, 390])
  test(`Основной сценарий ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Привлекаем",
    );
    await expect(
      page.getByRole("button", { name: "Запустить визуализацию" }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Выделить VK Реклама", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Выделить VK Реклама", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("tabpanel")).toContainText("подбор аудиторий");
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
    await page.getByRole("tab", { name: /VK Реклама/ }).click();
    await expect(page.getByRole("tabpanel")).toContainText("подбор аудиторий");
    await page.getByRole("tab", { name: /VK Реклама/ }).press("ArrowDown");
    await expect(page.getByRole("tabpanel")).toContainText("Поиск блогеров");
    await page.getByRole("tab", { name: /Influencer Marketing/ }).press("Home");
    await expect(page.getByRole("tabpanel")).toContainText(
      "Контекстная реклама",
    );
    const budget = page.getByRole("slider", {
      name: "Рекламный бюджет в месяц",
    });
    await budget.press("Home");
    for (let step = 0; step < 15; step++) await budget.press("ArrowRight");
    await expect(page.locator(".budget-total")).toContainText("250");
    await expect(page.locator(".budget-total")).toContainText("450");
    await page.getByRole("button", { name: "Обсудить объём работ" }).click();
    const dialog = page.getByRole("dialog", { name: "С чего начнём?" });
    await expect(dialog).toBeVisible();
    await expect(page.getByLabel("Рекламный бюджет, ₽ / месяц")).toHaveValue(
      "200000",
    );
    await page.getByRole("button", { name: "Подготовить бриф" }).click();
    await expect(
      page.getByText("Укажите, как к вам обращаться."),
    ).toBeVisible();
    await page.getByLabel("Как к вам обращаться").fill("Иван");
    await page.getByLabel("Компания или сайт").fill("Компания Тест");
    await page
      .getByLabel("Какая задача стоит перед бизнесом?")
      .fill("Нужны целевые заявки в Москве");
    await page.getByLabel("Рекламный бюджет, ₽ / месяц").fill("250000");
    await page.getByRole("checkbox", { name: "Яндекс Директ" }).check();
    await page.getByRole("button", { name: "Подготовить бриф" }).click();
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
    await budget.press("ArrowRight");
    await page.getByRole("button", { name: "Обсудить объём работ" }).click();
    await expect(page.getByLabel("Рекламный бюджет, ₽ / месяц")).toHaveValue(
      "210000",
    );
    await page.getByLabel("Рекламный бюджет, ₽ / месяц").fill("250000");
    await page.getByRole("button", { name: "Подготовить бриф" }).click();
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
