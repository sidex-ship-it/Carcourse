import { describe, it, expect } from "vitest";

import {
  formatBrief,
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
    expect(text).toMatch(/70\s000 ₽/);
    expect(formatBrief({ ...valid, channels: [] })).toContain(
      "Подобрать вместе",
    );
    expect(text).not.toContain("отправлен");
  });
  it("не направляет пользователя на фиктивный Telegram-аккаунт", () => {
    expect(telegramUrl("https://t.me/myagency_demo/", "SCALE")).toContain(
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
