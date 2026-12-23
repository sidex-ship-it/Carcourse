import { test, expect } from "./fixture";
test("Навигация, тарифы, коллаборации и слайды", async ({ page }) => {
  await page.goto("/");
  for (const a of await page.locator(".desktop-nav a,.hero-actions a").all()) {
    const id = await a.getAttribute("href");
    await a.click();
    await expect(page.locator(id!)).toBeInViewport();
  }
  for (const row of await page.locator(".offerings button").all()) {
    if ((await row.getAttribute("aria-expanded")) === "true") await row.click();
    await row.click();
    await expect(row).toHaveAttribute("aria-expanded", "true");
  }
  for (const format of await page.locator(".formats button").all()) {
    await format.click();
    await expect(format).toHaveAttribute("aria-pressed", "true");
  }
  await page.locator(".joinButton").click();
  await expect(page.locator(".joinButton")).toContainText("Объединить");
  for (const [i, name] of ["START", "BUSINESS", "SCALE"].entries()) {
    const cta = page.locator(".plans .button").nth(i);
    const href = await cta.getAttribute("href");
    if (href) {
      expect(decodeURIComponent(href)).toContain(name);
      expect(href).toMatch(/^https:\/\/t.me\//);
    } else {
      await cta.click();
      await expect(page.locator(".brief-intro")).toContainText(name);
      await page.keyboard.press("Escape");
    }
    await page.locator(".switches button").nth(i).click();
    await expect(page.locator(".estimateTotal")).toContainText(
      [/135\s000/, /170\s000/, /230\s000/][i],
    );
  }
  const report = page.locator("#analytics .report");
  await expect(report).toContainText("Пример отчёта");
  for (const str of [
    "Результаты интеграций",
    "Заявки и продажи",
    "Выполненные работы",
  ]) {
    await report.getByLabel("Следующий слайд").click();
    await expect(report).toContainText(str);
  }
  await report.getByLabel("Предыдущий слайд").click();
  await expect(report).toContainText("Заявки и продажи");
  const contact = page.locator("#contact .button");
  if (await contact.getAttribute("href"))
    await expect(contact).toHaveAttribute("href", /^https:\/\/t.me\//);
  else {
    await contact.click();
    await expect(page.locator(".brief-dialog")).toBeVisible();
  }
  await expect(page.locator("main")).not.toContainText("скидк");
});
