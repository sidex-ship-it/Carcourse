import { test, expect } from "@playwright/test";
for (const width of [1440, 390]) {
  test(`Полный путь демо на ширине ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Как устроен автомобиль." }),
    ).toBeVisible();
    await expect(page.locator("canvas")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
    await page
      .getByRole("link", { name: "Пройти бесплатный урок" })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: "Как поршень вращает коленвал." }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Запустить механизм" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Запустить механизм" }).click();
    const initial = await page.locator("#crank-angle").inputValue();
    await expect
      .poll(() => page.locator("#crank-angle").inputValue())
      .not.toBe(initial);
    await page.getByRole("button", { name: "Приостановить механизм" }).click();
    const slider = page.getByRole("slider", { name: "Угол коленвала" });
    await slider.focus();
    await slider.press("Home");
    await slider.press("ArrowRight");
    await expect(slider).toHaveValue("1");
    await slider.fill("0");
    await page.getByRole("button", { name: "Проверить положение" }).click();
    await expect(page.getByRole("status")).toContainText("Пока нет");
    await slider.fill("180");
    await page.getByRole("button", { name: "Проверить положение" }).click();
    await expect(page.getByRole("status")).toContainText("Верно!");
    await page.getByRole("button", { name: "Шатун", exact: true }).click();
    await expect(page.locator(".part-description")).toContainText(
      "Длина шатуна постоянна",
    );
    await page
      .locator(".lesson-engine")
      .screenshot({ path: `test-results/engine-${width}.png` });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByRole("button", { name: "Повернуть модель влево" }).focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Повернуть модель вправо" }).click();
    await page.getByRole("button", { name: "Приблизить модель" }).click();
    await page.getByRole("button", { name: "Отдалить модель" }).click();
    await page.getByRole("button", { name: "Сбросить ракурс и угол" }).click();
    await expect(slider).toHaveValue("0");
    await page.getByRole("button", { name: "Проверить ответы" }).click();
    await expect(page.locator(".quiz [role=alert]")).toHaveText(
      "Ответьте на все пять вопросов.",
    );
    for (const [i, index] of [0, 1, 2, 1, 0].entries())
      await page
        .locator("fieldset")
        .nth(i)
        .getByRole("radio")
        .nth(index)
        .check();
    await page.getByRole("button", { name: "Проверить ответы" }).click();
    await expect(page.locator(".quiz-result")).toContainText("Урок завершён");
    await expect(page.locator(".answer-explanation")).toHaveCount(5);
    await page.screenshot({
      path: `test-results/lesson-${width}.png`,
      fullPage: true,
    });
    await page.reload();
    await expect(page.locator(".saved-notice")).toContainText(
      "Лучший результат: 5/5",
    );
    if (width === 390) {
      await page.getByRole("button", { name: "Программа урока" }).click();
    }
    await expect(page.locator(".sidebar-progress")).toContainText("100%");
    for (let i = 0; i < 5; i++)
      await page.locator("fieldset").nth(i).getByRole("radio").nth(2).check();
    await page.getByRole("button", { name: "Проверить ответы" }).click();
    await expect(page.locator(".quiz-result")).toContainText(
      "Лучший результат: 5/5",
    );
    await page.getByRole("button", { name: "Повторить тест" }).click();
    await expect(page.getByRole("radio").first()).not.toBeChecked();
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Повторить урок" }).first(),
    ).toBeVisible();
    await page.goto("/program");
    await expect(page.locator(".picker-module")).toHaveCount(11);
    await expect(page.locator(".picker-lesson-description a")).toHaveAttribute(
      "href",
      "/learn/piston-crank",
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}
test("SVG без WebGL и запрет сохранения не блокируют урок", async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() =>
      null) as typeof HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new Error("Storage disabled");
      },
    });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/piston-crank");
  await expect(page.getByText("SVG-схема · WebGL недоступен")).toBeVisible();
  await expect(
    page.getByText("Браузер не разрешил локальное сохранение.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("slider", { name: "Угол коленвала" }).fill("180");
  await page.getByRole("button", { name: "Проверить положение" }).click();
  await expect(page.getByRole("status").last()).toContainText("Верно!");
  await page.getByRole("button", { name: "Цилиндр", exact: true }).click();
  await expect(page.locator(".part-description")).toContainText(
    "Направляет движение поршня",
  );
  await page.screenshot({
    path: "test-results/fallback-390.png",
    fullPage: true,
  });
});
