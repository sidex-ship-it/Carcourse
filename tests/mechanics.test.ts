import { describe, it, expect } from "vitest";
import {
  mechanism,
  RADIUS,
  ROD_LENGTH,
  atBottom,
  isPassed,
} from "../lib/mechanics";
import {
  emptyProgress,
  parseProgress,
  recordAttempt,
  PROGRESS_KEY,
  readProgress,
  saveProgress,
} from "../lib/progress";
describe("Кинематика кривошипно-шатунного механизма", () => {
  it("сохраняет длину шатуна на полном обороте", () => {
    for (let a = 0; a <= 360; a += 0.5) {
      const p = mechanism(a);
      expect(
        Math.hypot(p.piston.x - p.crank.x, p.piston.y - p.crank.y),
      ).toBeCloseTo(ROD_LENGTH, 10);
      expect(Math.hypot(p.crank.x, p.crank.y)).toBeCloseTo(RADIUS, 10);
    }
  });
  it("достигает обеих мёртвых точек и замыкает оборот", () => {
    expect(mechanism(0).piston.y).toBeCloseTo(ROD_LENGTH + RADIUS);
    expect(mechanism(180).piston.y).toBeCloseTo(ROD_LENGTH - RADIUS);
    expect(mechanism(360).piston.y).toBeCloseTo(mechanism(0).piston.y);
    for (let a = 0; a < 360; a++) {
      expect(mechanism(a).piston.y).toBeGreaterThanOrEqual(ROD_LENGTH - RADIUS);
      expect(mechanism(a).piston.y).toBeLessThanOrEqual(ROD_LENGTH + RADIUS);
    }
  });
  it("отвергает недопустимую геометрию", () => {
    expect(() => mechanism(30, 2, 1)).toThrow(RangeError);
  });
  it("проверяет НМТ с допуском ±5°, включая нормализацию", () => {
    for (const a of [175, 180, 185, 540, -180]) expect(atBottom(a)).toBe(true);
    for (const a of [174.9, 185.1, 0, 360]) expect(atBottom(a)).toBe(false);
  });
});
describe("Зачёт и локальный прогресс", () => {
  it("принимает только 4/5 и 5/5", () => {
    for (const n of [4, 5]) expect(isPassed(n)).toBe(true);
    for (const n of [-1, 0, 3, 4.5, 6, NaN]) expect(isPassed(n)).toBe(false);
  });
  it("сохраняет лучший результат при повторной попытке", () => {
    const p = recordAttempt({ ...emptyProgress, taskDone: true }, 5);
    expect(recordAttempt(p, 2)).toEqual(p);
    expect(p.completed).toBe(true);
  });
  it("требует и задания, и теста", () => {
    expect(recordAttempt(emptyProgress, 5).completed).toBe(false);
    expect(
      recordAttempt({ ...emptyProgress, taskDone: true }, 3).completed,
    ).toBe(false);
  });
  it("переживает повреждённые или устаревшие данные", () => {
    expect(parseProgress("broken")).toEqual(emptyProgress);
    expect(parseProgress('{"bestScore":100,"completed":true}').completed).toBe(
      false,
    );
    expect(parseProgress('{"bestScore":5,"taskDone":true}').completed).toBe(
      true,
    );
  });
  it("восстанавливает сохранённый результат после новой загрузки", () => {
    const data = new Map<string, string>();
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => data.set(key, value),
      },
    });
    const p = recordAttempt({ ...emptyProgress, taskDone: true }, 4);
    expect(saveProgress(p)).toBe(true);
    expect(data.has(PROGRESS_KEY)).toBe(true);
    expect(readProgress()).toEqual(p);
  });
  it("обрабатывает запрет localStorage", () => {
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: () => {
          throw new Error("denied");
        },
        setItem: () => {
          throw new Error("denied");
        },
      },
    });
    expect(readProgress()).toEqual(emptyProgress);
    expect(saveProgress(emptyProgress)).toBe(false);
  });
});
