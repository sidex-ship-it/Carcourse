import { services } from "../../config/agency";
import { test, expect } from "./fixture";

test.use({
  launchOptions: {
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  },
});
test.describe("Интерактивная модель", () => {
  for (const width of [1440, 390, 320, 768, 1024]) {
    test("Поворот, каналы и крупный план " + width, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      test.setTimeout(60000);
      await page.setViewportSize({ width, height: width >= 1000 ? 930 : 870 });
      await page.goto("/");
      const model = page.getByRole("group", { name: /^Интерактивная модель/ });
      await model.scrollIntoViewIfNeeded();
      await expect(model).toHaveAttribute("data-engine", "webgl");
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `test-results/model-${width}.png` });
      await model.press("ArrowRight");
      await expect(
        page.getByRole("button", { name: "Сбросить вид" }),
      ).toBeVisible();
      await model.press("Home");
      const vk = page.getByRole("button", { name: "Выделить VK Реклама" });
      await vk.click();
      await expect(vk).toHaveAttribute("aria-pressed", "true");
      await page.getByRole("button", { name: "Развернуть модель" }).click();
      const dialog = page.getByRole("dialog", { name: "Просмотр 3D-модели" });
      await expect(dialog).toBeVisible();
      const enlarged = dialog.locator("canvas");
      await expect(enlarged).toBeVisible();
      await expect(page.locator("canvas")).toHaveCount(1);
      await page.screenshot({ path: `test-results/large-${width}.png` });
      const plus = dialog.getByRole("button", { name: "Приблизить" });
      const minus = dialog.getByRole("button", { name: "Отдалить" });
      await expect(minus).toBeDisabled();
      await plus.click();
      await expect(minus).toBeEnabled();
      await minus.click();
      await expect(minus).toBeDisabled();
      const box = await enlarged.boundingBox();
      if (!box) throw Error("Нет модели");
      const x = box.x + box.width * 0.5,
        y = box.y + box.height * 0.5;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + box.width * 0.3, y + box.height * 0.1, {
        steps: 4,
      });
      await page.mouse.up();
      await dialog.getByRole("button", { name: "Сбросить вид" }).click();
      await dialog
        .getByRole("button", { name: "Выделить Influencer Marketing" })
        .click();
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      await expect(
        page.getByRole("button", { name: "Развернуть модель" }),
      ).toBeFocused();
      await expect(model).toHaveAttribute("data-engine", "webgl");
      await expect(page.getByRole("tabpanel")).toContainText("Поиск блогеров");
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(errors).toEqual([]);
    });
  }
});
test("Пауза, возобновление и восстановление WebGL", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1024, height: 810 });
  await page.goto("/");
  const model = page.getByRole("group", { name: /^Интерактивная модель/ });
  await expect(model).toHaveAttribute("data-engine", "webgl");
  const start = page.getByRole("button", { name: "Запустить визуализацию" });
  const before = await model.screenshot();
  await start.click();
  const pause = page.getByRole("button", {
    name: "Приостановить визуализацию",
  });
  await expect(pause).toBeVisible();
  await pause.click();
  const after = await model.screenshot();
  expect(after.equals(before)).toBe(false);
  expect((await model.screenshot()).equals(after)).toBe(true);
  await model.locator("canvas").evaluate((el) => {
    const extension = (el as HTMLCanvasElement)
      .getContext("webgl2")!
      .getExtension("WEBGL_lose_context")!;
    el.addEventListener(
      "webglcontextlost",
      () => setTimeout(() => extension.restoreContext(), 500),
      { once: true },
    );
    extension.loseContext();
  });
  await expect(model).toHaveAttribute("data-engine", "poster");
  await expect(model).toHaveAttribute("data-engine", "webgl");
});

test("Резервные изображения при отсутствии WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const canvas = HTMLCanvasElement.prototype;
    const context = canvas.getContext;
    Object.defineProperty(canvas, "getContext", {
      value: function (kind: string, ...options: unknown[]) {
        return kind === "webgl2"
          ? null
          : Reflect.apply(context, this, [kind, ...options]);
      },
    });
  });
  await page.goto("/");
  const model = page.getByRole("group", { name: /^Интерактивная модель/ });
  await expect(model).toHaveAttribute("data-engine", "poster");
  await page.getByRole("button", { name: "Выделить VK Реклама" }).click();
  await expect(model.locator("img")).toHaveAttribute("src", "/orbit-1.webp");
  await expect
    .poll(() =>
      model
        .locator("img")
        .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    )
    .toBe(1280);
  await model.press("ArrowRight");
  await page.getByRole("button", { name: "Сбросить вид" }).click();
  await expect(model).toBeFocused();

  // All twelve explanations remain available without GPU acceleration.
  await page.setViewportSize({ width: 320, height: 680 });
  await page.getByRole("button", { name: "Развернуть модель" }).click();
  const dialog = page.getByRole("dialog", { name: "Просмотр 3D-модели" });
  const buttons = dialog
    .getByRole("group", { name: "Этапы пути к заявке" })
    .getByRole("button");
  const caption = dialog.locator("#expanded-step");
  for (const service of services) {
    await dialog
      .getByRole("button", { name: "Выделить " + service.name })
      .click();
    for (const [index, step] of service.path.entries()) {
      await buttons.nth(index).click();
      await expect(buttons.nth(index)).toHaveAttribute("aria-pressed", "true");
      await expect(caption).toContainText(step.text);
      await expect(caption).toBeInViewport({ ratio: 1 });
    }
  }
  await expect(
    dialog.getByRole("button", { name: "Выделить Яндекс Директ" }),
  ).toBeInViewport({ ratio: 1 });
});

test.describe("Сенсорный экран", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  test("Жесты поворота, масштабирования и сброса", async ({ page }) => {
    test.setTimeout(60000);
    await page.goto("/");
    const model = page.getByRole("group", { name: /^Интерактивная модель/ });
    await model.scrollIntoViewIfNeeded();
    await expect(model).toHaveAttribute("data-engine", "webgl");
    await page.getByRole("button", { name: "Развернуть модель" }).tap();
    const dialog = page.getByRole("dialog", { name: "Просмотр 3D-модели" });
    await expect(dialog.locator("canvas")).toBeVisible();
    const touch = await page.context().newCDPSession(page);
    const gesture = (
      type: "touchStart" | "touchMove" | "touchEnd",
      ...xs: number[]
    ) =>
      touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: xs.map((x, id) => ({ x, id, y: 350 })),
      });
    await gesture("touchStart", 110);
    await gesture("touchMove", 200);
    await gesture("touchEnd");
    await dialog.getByRole("button", { name: "Сбросить вид" }).tap();
    await gesture("touchStart", 155, 235);
    await gesture("touchMove", 70, 320);
    await gesture("touchEnd");
    await expect(
      dialog.getByRole("button", { name: "Приблизить" }),
    ).toBeDisabled();
    await dialog.getByRole("button", { name: "Сбросить вид" }).tap();
    await expect(
      dialog.getByRole("button", { name: "Отдалить" }),
    ).toBeDisabled();
    await dialog.getByRole("button", { name: "Закрыть просмотр" }).tap();
    await expect(dialog).not.toBeVisible();
  });
});

test("Плавная смена формы с прерыванием перехода", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1024, height: 810 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const model = page.getByRole("group", { name: /^Интерактивная модель/ });
  await expect(model).toHaveAttribute("data-engine", "webgl");
  await page
    .getByRole("button", { name: "Приостановить визуализацию" })
    .click();
  const weights = () =>
    model.locator("canvas").evaluate((el) => {
      const gl = (el as HTMLCanvasElement).getContext("webgl2")!;
      const program = gl.getParameter(gl.CURRENT_PROGRAM);
      const blend = gl.getUniformLocation(program, "blend")!;
      return Array.from(gl.getUniform(program, blend) as Float32Array);
    });
  expect(await weights()).toEqual([1, 0, 0]);
  await page.getByRole("button", { name: "Выделить VK Реклама" }).click();
  await expect
    .poll(async () => {
      const [, v] = await weights();
      return v > 0 && v < 1;
    })
    .toBe(true);
  await page
    .getByRole("button", { name: "Выделить Influencer Marketing" })
    .click();
  await expect.poll(weights, { timeout: 20000 }).toEqual([0, 0, 1]);
  await expect(page.getByRole("tabpanel")).toContainText("Поиск блогеров");
});

test("Выбор сектора на пластине, по метке и с клавиатуры", async ({ page }) => {
  test.setTimeout(80000);
  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto("/");
  const model = page.getByRole("group", { name: /^Интерактивная модель/ });
  await expect(model).toHaveAttribute("data-engine", "webgl");
  const stages = page
    .getByRole("group", { name: "Этапы пути к заявке" })
    .getByRole("button");
  const caption = page.locator("#inline-step");
  await expect(stages).toHaveCount(4);
  await expect(stages.nth(0)).toHaveAttribute("aria-pressed", "true");
  const box = await model.boundingBox();
  if (!box) throw Error("Нет модели");
  const r = Math.min(box.width, box.height) / 2;
  // Tap the front fin, away from the much smaller circular marker.
  await page.mouse.click(
    box.x + box.width / 2 - 0.58 * r,
    box.y + box.height / 2 + 0.56 * r,
  );
  await expect(stages.nth(3)).toHaveAttribute("aria-pressed", "true");
  await expect(caption).toContainText("лишь клики");
  await stages.nth(3).press("ArrowRight");
  await expect(stages.nth(0)).toBeFocused();
  await expect(caption).toContainText("своими руками");
  const dot = await page.locator("[data-leader] circle").nth(2).boundingBox();
  if (!dot) throw Error("Нет метки третьего этапа");
  await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
  await expect(stages.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(caption).toContainText("по метке", { ignoreCase: true });
  await page.getByRole("button", { name: "Выделить VK Реклама" }).click();
  await expect(caption).toContainText("форме VK");
  await page
    .getByRole("button", { name: "Выделить Influencer Marketing" })
    .click();
  await expect(caption).toContainText("Зритель заказывает");
  await stages.nth(1).click();
  await expect(caption).toContainText("Блогер показывает");
  await page.screenshot({ path: "test-results/journey-influence.png" });
});

test("Путь к заявке автоматически движется, выбор этапа его останавливает", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  const model = page.getByRole("group", { name: /^Интерактивная модель/ });
  await model.scrollIntoViewIfNeeded();
  await expect(model).toHaveAttribute("data-engine", "webgl");
  await page.getByRole("button", { name: "Запустить визуализацию" }).click();
  const stages = page
    .getByRole("group", { name: "Этапы пути к заявке" })
    .getByRole("button");
  await expect(stages.nth(1)).toHaveAttribute("aria-pressed", "true", {
    timeout: 30000,
  });
  await stages.nth(2).click();
  await expect(
    page.getByRole("button", { name: "Запустить визуализацию" }),
  ).toBeVisible();
  await expect(stages.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#inline-step")).toBeInViewport();
  await page.screenshot({ path: "test-results/journey-mobile.png" });
});
