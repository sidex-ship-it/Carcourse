import { describe, it, expect } from "vitest";
import { budgetData, funnelData, rate } from "@/lib/model-data";
import { formatBrief } from "@/lib/brief";

describe("Модели", () => {
  it("рассчитывает переходы из показов, заявки из переходов и общую долю", () => {
    const examples = [
      funnelData(["60000", "1200", "30"]),
      funnelData(["40000", "900", "45"]),
    ];
    expect(examples[0].rates).toEqual(["0,05%", "2%", "2,5%"]);
    expect(examples[1].rates).toEqual(["0,11%", "2,25%", "5%"]);
  });
  it("учитывает нули, дроби и порядок этапов", () => {
    expect(funnelData(["0", "0", "0"]).rates).toEqual(["—", "—", "—"]);
    expect(funnelData(["150", "0", "0"]).rates).toEqual(["0%", "0%", "—"]);
    for (const invalid of ["", "-2", "0.1", "151", "NaN", "1000000000"])
      expect(funnelData(["150", invalid, "0"]).invalid).toEqual(1);
    expect(rate(1, 10000000)).toBe("<0,01%");
  });
  it("разделяет расходы и передаёт итог в бриф", () => {
    expect(budgetData("30000", 70000)).toEqual({
      ad: 30000,
      sum: 100000,
      share: 0.3,
      percentages: ["30%", "70%"],
    });
    expect(budgetData("0", 70000)?.sum).toBe(70000);
    expect(budgetData("", 70000)).toBeNull();
    const brief = {
      business: "Тест",
      name: "Иван",
      channels: [],
      task: "",
      adBudget: 0,
    };
    expect(formatBrief(brief, "BUSINESS")).toMatch(
      /Услуги и рекламный бюджет — 70\s000 ₽/,
    );
    expect(formatBrief(brief, "START")).toMatch(/35\s000 ₽/);
    expect(formatBrief(brief, "SCALE")).toMatch(/130\s000 ₽/);
  });
});
