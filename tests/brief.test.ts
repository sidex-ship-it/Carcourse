import { describe, it, expect } from "vitest";
import { agency } from "../config/agency";
import {
  budgetRange,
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
  it("требует реальные вводные и минимальный рекламный бюджет", () => {
    expect(validateBrief(valid)).toEqual({});
    expect(
      Object.keys(
        validateBrief({
          ...valid,
          name: " ",
          business: "",
          task: "мало",
          adBudget: 1000,
        }),
      ),
    ).toEqual(["name", "business", "task", "adBudget"]);
    expect(validateBrief({ ...valid, adBudget: NaN })).toHaveProperty(
      "adBudget",
    );
  });
  it("складывает бюджет и отдельную стоимость услуг без обещаний доходности", () => {
    expect(budgetRange(50000)).toEqual({
      adBudget: 50000,
      minimum: 100000,
      maximum: 300000,
    });
    expect(budgetRange(-100).adBudget).toBe(agency.pricing.minimumAdBudget);
    expect(budgetRange(Infinity).adBudget).toBe(agency.pricing.minimumAdBudget);
    expect(budgetRange(99999999).adBudget).toBe(
      agency.pricing.maximumPlannerBudget,
    );
  });
  it("сохраняет введённые данные в готовом тексте, не сообщает об отправке", () => {
    const text = formatBrief(valid);
    expect(text).toContain(valid.business);
    expect(text).toContain(valid.task);
    expect(text).toContain("Рекламный бюджет оплачивается отдельно");
    expect(formatBrief({ ...valid, channels: [] })).toContain(
      "Подобрать вместе",
    );
    expect(text).not.toContain("отправлен");
  });
  it("не направляет пользователя на фиктивный Telegram-аккаунт", () => {
    expect(telegramUrl(null)).toBeNull();
    expect(telegramUrl("@username")).toBeNull();
    expect(telegramUrl("https://bad.example")).toBeNull();
    expect(telegramUrl("@myagency_demo")).toBe("https://t.me/myagency_demo");
  });
});
