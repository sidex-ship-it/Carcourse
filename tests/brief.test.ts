import { describe, it, expect } from "vitest";

import {
  formatBrief,
  budgetBreakdown,
  telegramUrl,
  validateBrief,
  type Brief,
} from "../lib/brief";
const valid: Brief = {
  name: "Иван",
  business: "Производство мебели",
  task: "Нужно привлечь заявки в Москве",
  channels: ["Яндекс Директ"],
  adBudget: 100000,
};
describe("Бриф и бюджет", () => {
  it("требует реальные вводные и неотрицательный бюджет", () => {
    expect(validateBrief(valid)).toEqual({});
    expect(
      Object.keys(
        validateBrief({
          ...valid,
          name: " ",
          business: "",
          task: "мало",
          adBudget: -1,
        }),
      ),
    ).toEqual(["name", "business", "task", "adBudget"]);
    expect(validateBrief({ ...valid, adBudget: NaN })).toHaveProperty(
      "adBudget",
    );
  });
  it("позволяет обсудить бюджет без минимальной суммы", () => {
    expect(validateBrief({ ...valid, adBudget: 1000 })).toEqual({});
    expect(formatBrief({ ...valid, adBudget: null })).toContain(
      "Обсудить вместе",
    );
  });
  it("сохраняет введённые данные в готовом тексте, не сообщает об отправке", () => {
    const text = formatBrief(valid, "BUSINESS");
    expect(text).toContain(valid.business);
    expect(text).toContain(valid.task);
    expect(text).toContain("Рекламный бюджет оплачивается отдельно");
    expect(text).toMatch(/115\s000 ₽/);
    expect(formatBrief({ ...valid, channels: [] })).toContain(
      "Подобрать вместе",
    );
    expect(text).not.toContain("отправлен");
  });
  it("не направляет пользователя на фиктивный Telegram-аккаунт", () => {
    expect(telegramUrl("https://t.me/myagency_demo/", "BUSINESS")).toContain(
      "t.me/myagency_demo?text=",
    );
    expect(
      decodeURIComponent(telegramUrl("@myagency_demo", "START")!),
    ).toContain("START");
    expect(telegramUrl(null)).toBeNull();
    expect(telegramUrl("@username")).toBeNull();
    expect(telegramUrl("https://bad.example")).toBeNull();
    expect(telegramUrl("@myagency_demo")).toBe("https://t.me/myagency_demo");
  });
});

it("исключает вторую площадку TRIAL из проверки полей и суммы", () => {
  const raw = ["12000", "24000", "5000", "3000"];
  expect(budgetBreakdown(raw, true, "VK Реклама")).toMatchObject({
    amounts: [12000, 0, 5000, 3000],
    ad: 20000,
  });
  expect(budgetBreakdown(raw, true, "Яндекс Директ")).toMatchObject({
    amounts: [0, 24000, 5000, 3000],
    ad: 32000,
  });
  expect(budgetBreakdown(raw, false).ad).toBe(44000);
  expect(
    budgetBreakdown(["-1", "0", "0", "0"], true, "Яндекс Директ").invalid.some(
      Boolean,
    ),
  ).toBe(false);
});
it("не приписывает цену индивидуальному проекту или консультации", () => {
  for (const option of ["Необходима консультация", "Индивидуальный проект"]) {
    const text = formatBrief(valid, option);
    expect(text).toContain(option);
    expect(text).not.toContain("Всего за месяц");
  }
});
