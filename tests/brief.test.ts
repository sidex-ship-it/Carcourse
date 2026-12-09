import { describe, it, expect } from "vitest";
import { agency } from "../config/agency";
import {
  budgetRange,
  discountedFee,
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
    expect(budgetRange(50000)).toMatchObject({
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
  it("применяет скидку только к услугам, сохраняя рекламный бюджет и обычную цену", () => {
    expect(discountedFee(50_000)).toBe(5_000);
    expect(discountedFee(250_000)).toBe(25_000);
    expect(discountedFee(50_000, 80)).toBe(10_000);
    expect(discountedFee(50_000, 0)).toBe(50_000);
    expect(budgetRange(50_000)).toMatchObject({
      adBudget: 50_000,
      standardFee: { minimum: 50_000, maximum: 250_000 },
      firstMonth: {
        feeMinimum: 5_000,
        feeMaximum: 25_000,
        minimum: 55_000,
        maximum: 75_000,
      },
      minimum: 100_000,
      maximum: 300_000,
    });
    expect(budgetRange(200_000).firstMonth).toMatchObject({
      minimum: 205_000,
      maximum: 225_000,
    });
    expect(budgetRange(1_000_000).firstMonth).toMatchObject({
      minimum: 1_005_000,
      maximum: 1_025_000,
    });
  });
  it("сохраняет введённые данные в готовом тексте, не сообщает об отправке", () => {
    const text = formatBrief(valid);
    expect(text).toContain(valid.business);
    expect(text).toContain(valid.task);
    expect(text).toContain("Рекламный бюджет оплачивается отдельно");
    expect(text).toContain("скидкой 90%");
    expect(text).toMatch(/в первый месяц: 5\s000 ₽ — 25\s000 ₽/);
    expect(text).toMatch(/со второго месяца: 50\s000 ₽ — 250\s000 ₽/);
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
