import { test, expect } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`Акция, прозрачность и FAQ — ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 960 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page.locator(".promo-strip").click();
    await expect(page).toHaveURL(/#offer$/);
    await expect(
      page.getByRole("heading", {
        name: "Первый месяц со скидкой 90%",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator(".offer-terms")).toContainText("5");
    await expect(page.locator(".offer-terms s")).toHaveText(/50\s000 ₽/);
    await page
      .getByRole("button", { name: "Обсудить сотрудничество", exact: true })
      .click();
    await expect(
      page.getByRole("dialog", { name: "С чего начнём?", exact: true }),
    ).toBeVisible();
    await page.keyboard.press("Escape");

    const trust = page.locator("#transparency");
    await expect(trust.locator("li")).toHaveCount(4);
    await expect(trust).toContainText("Ваш бюджет — под вашим контролем.");
    expect(
      await page
        .locator("#approach")
        .evaluate((el) => el.nextElementSibling?.id),
    ).toBe("transparency");
    expect(
      await page.locator("#offer").evaluate((el) => el.nextElementSibling?.id),
    ).toBe("pricing");

    const budget = page.getByRole("slider", {
      name: "Рекламный бюджет в месяц",
    });
    await budget.press("Home");
    await expect(page.locator(".budget-total > strong")).toHaveText(
      /55\s000 ₽ — 75\s000 ₽/,
    );
    await budget.press("End");
    await expect(page.locator(".budget-total > strong")).toHaveText(
      /1\s005\s000 ₽ — 1\s025\s000 ₽/,
    );
    await expect(page.locator(".budget-renewal b")).toHaveText(
      /1\s050\s000 ₽ — 1\s250\s000 ₽/,
    );
    await expect(page.locator(".budget-breakdown dd").first()).toHaveText(
      /1\s000\s000 ₽/,
    );

    const questions = page.locator(".faq-item");
    await expect(questions).toHaveCount(5);
    for (const question of await questions.all()) {
      await question.locator("summary").press("Enter");
      await expect(question).toHaveAttribute("open", "");
      await expect(question.locator(".faq-answer")).toBeVisible();
      await question.locator("summary").press("Space");
      await expect(question).not.toHaveAttribute("open", "");
    }
    expect(
      await page.locator("html").evaluate((el) => el.scrollWidth <= innerWidth),
    ).toBe(true);
    await expect(page.locator('a[href="https://t.me/username"]')).toHaveCount(
      0,
    );
    expect(errors).toEqual([]);
    await page.locator("#offer").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `test-results/commercial-${width}.png` });
  });
}
